import { exportFileStem, generateTecplotLayout, generateTecplotMacro } from '../calculators/tecplotEstimate'
import type { TecplotState } from '../models/tecplotLesson'
import { downloadTecplotFile } from './tecplotPersistence'

const svgNamespace = 'http://www.w3.org/2000/svg'
const frameWidth = 760
const frameHeight = 424
const rounded = (value: number) => Number(value.toFixed(3))

function createPngDensityChunk(dpi: number) {
  const bytes = new Uint8Array(21)
  const view = new DataView(bytes.buffer)
  const density = Math.round(dpi / 0.0254)
  view.setUint32(0, 9)
  bytes.set([112, 72, 89, 115], 4)
  view.setUint32(8, density)
  view.setUint32(12, density)
  bytes[16] = 1
  let crc = -1
  for (const byte of bytes.subarray(4, 17)) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
  }
  view.setUint32(17, (crc ^ -1) >>> 0)
  return bytes
}

export async function withPngDensity(png: Blob, dpi: number) {
  const bytes = new Uint8Array(await png.arrayBuffer())
  const view = new DataView(bytes.buffer)
  if (bytes.length < 33 || view.getUint32(0) !== 0x89504e47 || view.getUint32(12) !== 0x49484452) {
    throw new Error('PNG encoder returned an invalid image.')
  }
  const chunks: Uint8Array<ArrayBuffer>[] = [bytes.subarray(0, 33), createPngDensityChunk(dpi)]
  for (let offset = 33; offset + 12 <= bytes.length;) {
    const end = offset + view.getUint32(offset) + 12
    if (end > bytes.length) throw new Error('Incomplete PNG chunk.')
    if (view.getUint32(offset + 4) !== 0x70485973) chunks.push(bytes.subarray(offset, end))
    offset = end
  }
  return new Blob(chunks, { type: 'image/png' })
}

async function rasterFigure(frames: SVGSVGElement[], width: number, dpi: number) {
  const root = document.createElementNS(svgNamespace, 'svg')
  root.setAttribute('viewBox', `0 0 ${frameWidth * frames.length} ${frameHeight}`)
  root.setAttribute('width', String(frameWidth * frames.length))
  root.setAttribute('height', String(frameHeight))
  frames.forEach((frame, index) => {
    const copy = frame.cloneNode(true) as SVGSVGElement
    copy.setAttribute('x', String(index * frameWidth))
    copy.setAttribute('width', String(frameWidth))
    copy.setAttribute('height', String(frameHeight))
    root.append(copy)
  })
  const svg = new XMLSerializer().serializeToString(root)
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const image = new Image()
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error('Unable to rasterize the scientific figure.'))
      image.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = Math.round(width * frameHeight / (frameWidth * frames.length))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas is unavailable.')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) =>
      value ? resolve(value) : reject(new Error('Unable to encode PNG.')), 'image/png'))
    return withPngDensity(blob, dpi)
  } finally {
    URL.revokeObjectURL(url)
  }
}

const vectorText = (input: string) => input.replace(/[·–−]/g, '-').replace(/≈/g, '~')
const postscriptText = (input: string) => '(' + input.replace(/[\\()]/g, '\\$&') + ')'
const number = (element: Element, attr: string) => Number(element.getAttribute(attr) || 0)

export function vectorFigure(frames: SVGSVGElement[], widthIn: number, format: 'EPS' | 'PDF') {
  const pdf = format === 'PDF'
  const scale = widthIn * 72 / (frameWidth * frames.length)
  const width = rounded(widthIn * 72)
  const height = rounded(frameHeight * scale)
  const signed = (x: number, y: number, index: number) => `${rounded((x + frameWidth * index) * scale)} ${rounded((frameHeight - y) * scale)}`
  const body: string[] = []
  const opacities = new Set<number>()
  const move = pdf ? 'm' : 'moveto'
  const line = pdf ? 'l' : 'lineto'
  const close = pdf ? 'h' : 'closepath'
  const curve = pdf ? 'c' : 'curveto'
  const push = () => body.push(pdf ? 'q' : 'gsave')
  const pop = () => body.push(pdf ? 'Q' : 'grestore')

  function color(hex: string, opacity: number, stroke = false) {
    const alpha = pdf ? 1 : opacity
    const channels = [1, 3, 5].map((index) => rounded(1 - (1 - parseInt(hex.slice(index, index + 2), 16) / 255) * alpha))
    body.push(channels.join(' ') + (pdf ? stroke ? ' RG' : ' rg' : ' setrgbcolor'))
  }

  function alpha(value: number) {
    if (pdf && value < 1) {
      const percent = Math.round(value * 100)
      opacities.add(percent)
      body.push('/A' + percent + ' gs')
    }
  }

  function polygon(coords: number[][], index: number, closed = true) {
    const points = coords.map(([x, y], i) => signed(x, y, index) + ' ' + (i ? line : move))
    if (closed) points.push(close)
    return points.join('\n')
  }

  function rect(element: Element, index: number) {
    const x = number(element, 'x'), y = number(element, 'y')
    const w = number(element, 'width'), h = number(element, 'height')
    return polygon([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], index)
  }

  function visit(element: Element, index: number, opacity = 1, inheritedFill = '#000000', inheritedFont = 12) {
    const name = element.localName
    if (name === 'defs') return
    const fill = element.getAttribute('fill') ?? inheritedFill
    const fontSize = number(element, 'font-size') || inheritedFont
    const localOpacity = opacity * Number(element.getAttribute('opacity') ?? 1)
    const clipId = /^url\(#(.+)\)$/.exec(element.getAttribute('clip-path') ?? '')?.[1]
    const clip = clipId ? frames[index].ownerDocument.getElementById(clipId)?.firstElementChild : null
    if (clip) {
      push()
      if (!pdf) body.push('newpath')
      body.push(rect(clip, index), pdf ? 'W n' : 'clip newpath')
    }
    if (name === 'g' || name === 'svg') {
      for (const child of Array.from(element.children)) visit(child, index, localOpacity, fill, fontSize)
    }
    if (name === 'text') {
      const value = vectorText(element.textContent ?? '')
      if (/[^\x20-\x7e]/.test(value)) throw new Error('PDF/EPS uses a Latin vector font. Use ASCII figure captions or export PNG.')
      const anchor = element.getAttribute('text-anchor')
      const advance = Array.from(value).reduce((sum, char) => sum + (/[ilI1 .:!]/.test(char) ? 0.28 : /[MW@]/.test(char) ? 0.83 : 0.55), 0) * fontSize
      const offset = anchor === 'middle' ? advance / 2 : anchor === 'end' ? advance : 0
      push()
      alpha(localOpacity)
      color(fill, localOpacity)
      const point = signed(number(element, 'x') - offset, number(element, 'y'), index)
      const size = rounded(fontSize * scale)
      body.push(pdf ? `BT /F1 ${size} Tf 1 0 0 1 ${point} Tm ${postscriptText(value)} Tj ET`
        : `/Helvetica findfont ${size} scalefont setfont ${point} moveto ${postscriptText(value)} show`)
      pop()
    }
    let path = ''
    if (name === 'rect') path = rect(element, index)
    if (name === 'line') path = polygon([[number(element, 'x1'), number(element, 'y1')], [number(element, 'x2'), number(element, 'y2')]], index, false)
    if (name === 'polygon' || name === 'polyline') {
      const points = element.getAttribute('points')?.trim()
      if (points) path = polygon(points.split(/\s+/).map((point) => point.split(',').map(Number)), index, name === 'polygon')
    }
    if (name === 'path') {
      const parts = Array.from((element.getAttribute('d') ?? '').matchAll(/M([^Z]+)Z/g), (part) =>
        polygon(part[1].split('L').map((point) => point.split(',').map(Number)), index))
      path = parts.join('\n')
    }
    if (name === 'circle') {
      const x = number(element, 'cx'), y = number(element, 'cy'), r = number(element, 'r')
      const k = r * 0.55228475
      path = [signed(x + r, y, index) + ' ' + move,
        ...[[x+r,y+k,x+k,y+r,x,y+r], [x-k,y+r,x-r,y+k,x-r,y], [x-r,y-k,x-k,y-r,x,y-r], [x+k,y-r,x+r,y-k,x+r,y]]
          .map(([ax,ay,bx,by,cx,cy]) => [signed(ax,ay,index), signed(bx,by,index), signed(cx,cy,index), curve].join(' ')),
        close].join('\n')
    }
    const stroke = element.getAttribute('stroke')
    if (path && fill !== 'none' && name !== 'line') {
      const fillOpacity = localOpacity * Number(element.getAttribute('fill-opacity') ?? 1)
      push()
      alpha(fillOpacity)
      color(fill, fillOpacity)
      if (!pdf) body.push('newpath')
      body.push(path, pdf ? 'f' : 'fill')
      pop()
    }
    if (path && stroke && stroke !== 'none') {
      push()
      alpha(localOpacity)
      color(stroke, localOpacity, true)
      body.push(rounded((number(element, 'stroke-width') || 1) * scale) + (pdf ? ' w' : ' setlinewidth'))
      const dash = element.getAttribute('stroke-dasharray')
      if (dash) body.push('[' + dash.split(' ').map((n) => rounded(Number(n) * scale)).join(' ') + (pdf ? '] 0 d' : '] 0 setdash'))
      if (!pdf) body.push('newpath')
      body.push(path, pdf ? 'S' : 'stroke')
      pop()
    }
    if (clip) pop()
  }

  frames.forEach((frame, i) => visit(frame, i))
  const stream = body.join('\n') + '\n'
  if (!pdf) return '%!PS-Adobe-3.0 EPSF-3.0\n%%BoundingBox: 0 0 ' + Math.ceil(width) + ' ' + Math.ceil(height) +
    '\n%%HiResBoundingBox: 0 0 ' + width + ' ' + height + '\n%%EndComments\n' + stream + 'showpage\n%%EOF\n'
  const alphaResources = Array.from(opacities, (n) => `/A${n} << /Type /ExtGState /ca ${n / 100} /CA ${n / 100} >>`).join(' ')
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /Font << /F1 4 0 R >> /ExtGState << ${alphaResources} >> >> /Contents 5 0 R >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}endstream`,
  ]
  let documentText = '%PDF-1.4\n'
  const offsets = objects.map((object, index) => {
    const offset = documentText.length
    documentText += `${index + 1} 0 obj\n${object}\nendobj\n`
    return offset
  })
  const xref = documentText.length
  return documentText + 'xref\n0 6\n0000000000 65535 f \n' +
    offsets.map((offset) => String(offset).padStart(10, '0') + ' 00000 n \n').join('') +
    `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
}

export async function exportTecplotFigure(state: TecplotState, frames: SVGSVGElement[]) {
  const { format, basename, dpi, widthIn } = state.export
  const stem = exportFileStem(basename)
  if (format === '.mcr') return downloadTecplotFile(stem + '.mcr', generateTecplotMacro(state))
  if (format === '.lay') return downloadTecplotFile(stem + '.lay', generateTecplotLayout(state))
  if (!frames.length) throw new Error('There is no plot to export.')
  if (format === 'PNG') {
    const width = Math.round(dpi * widthIn)
    if (width > 8192) throw new Error('PNG width exceeds 8192 pixels. Reduce the width or DPI.')
    return downloadTecplotFile(stem + '.png', await rasterFigure(frames, width, dpi))
  }
  const type = format === 'PDF' ? 'application/pdf' : 'application/postscript'
  downloadTecplotFile(stem + '.' + format.toLowerCase(), vectorFigure(frames, widthIn, format), type)
}
