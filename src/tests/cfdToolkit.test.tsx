import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  compressibleIsentropicFlow, fanOperatingPoint, meshComputeResource, porousMediaCoefficients,
  radiationOpticalThickness, thermalCoolingFlow,
} from '../calculators/cfdEngineering'
import { calculatorCatalog } from '../calculators/registry'
import { calculate, formatCalculationValue } from '../calculators/implementations'
import { evaluateMaterialProperties, evaluatePolynomial, fitFluentProperty } from '../calculators/fluidProperties'
import { materialProperties } from '../knowledge/materialProperties'
import {
  parseCheckMeshReport, parseResidualOrMonitorLog, SAMPLE_BAD_MESH_REPORT, SAMPLE_CONVERGED_OUT,
  SAMPLE_GOOD_MESH_REPORT, SAMPLE_OSCILLATING_LOG,
} from '../calculators/cfdDiagnostics'
import { generateFluentJournal, generateFluentUdf, generateNamedExpression } from '../calculators/fluentCodeGen'
import type { FluentJournalConfig, FluentUdfTemplate } from '../calculators/fluentCodeGen'
import {
  buildSimulationChecklistJson, buildSimulationChecklistMarkdown, CFD_WORKBENCH_SYNC_KEY,
  clearCfdWorkbenchSync, readCfdWorkbenchSync, writeCfdWorkbenchSync,
} from '../utils/cfdWorkbenchSync'
import CfdToolkitPage from '../pages/CfdToolkitPage'

describe('CFD calculator relations', () => {
  it('recovers Darcy–Forchheimer coefficients from pressure-drop samples and rejects unidentifiable fits', () => {
    const fit = porousMediaCoefficients([[1, 3], [2, 10], [3, 21]], 0.1, 2, 0.01)
    expect(fit.viscousResistance).toBeCloseTo(1000)
    expect(fit.inertialResistance).toBeCloseTo(20)
    expect(fit.permeability).toBeCloseTo(0.001, 10)
    expect(fit.rSquared).toBeCloseTo(1, 12)
    expect(porousMediaCoefficients([[1, 1], [2, 4], [3, 9]], 1, 1, 1).permeability).toBeNull()
    expect(() => porousMediaCoefficients([[0, 0], [1, 1], [1, 1]], 1, 1, 1)).toThrow(/速度/)
    expect(() => porousMediaCoefficients([[-1, 0], [1, 1], [2, 2]], 1, 1, 1)).toThrow(/非负/)
    expect(() => porousMediaCoefficients([[1, 3], [2, 4], [3, 3]], 1, 1, 1)).toThrow(/负阻力/)
  })

  it('intersects the fan and system curves on the positive branch and exports a velocity-based Fluent polynomial', () => {
    const fan = fanOperatingPoint(100, 1, 100, undefined, 0.5)
    expect(fan.flow).toBeCloseTo(Math.SQRT1_2)
    expect(fan.pressure).toBeCloseTo(50)
    expect(fan.airPower).toBeCloseTo(50 * Math.SQRT1_2)
    expect(fan.c2).toBeCloseTo(-25)
    const mid = fanOperatingPoint(100, 1, 100, 0.6, 0.5)
    expect(evaluatePolynomial([mid.c0, mid.c1, mid.c2], mid.flow / 0.5)).toBeCloseTo(mid.pressure)
    expect(evaluatePolynomial([mid.c0, mid.c1, mid.c2], 1)).toBeCloseTo(60)
    expect(fanOperatingPoint(100, 1, 0, 0.25).flow).toBe(1)
    expect(() => fanOperatingPoint(100, 1, 100, 0.9)).toThrow(/单调/)
  })

  it('uses an energy balance and signed Richardson number with flow conversion through the calculator UI contract', () => {
    const cooling = thermalCoolingFlow(4180, 10, 1000, 4180, 0.1, 0.1, 0.001, 10)
    expect(cooling.massFlow).toBeCloseTo(0.1)
    expect(cooling.volumeFlow).toBeCloseTo(0.0001)
    expect(cooling.resistance).toBeCloseTo(10 / 4180)
    expect(cooling.richardson).toBeCloseTo(1)
    expect(cooling.regime).toMatch(/混合/)
    expect(thermalCoolingFlow(1, 10, 10, 10, 1, 0.01, -0.001).richardson).toBeLessThan(0)
    const definition = calculatorCatalog.find(entry => entry.id === 'thermal-cooling-flow')!
    const values = Object.fromEntries(definition.inputs.map(input => [input.id, { value: input.defaultValue! }]))
    const result = calculate(definition, values)
    expect(formatCalculationValue(result.outputs.find(output => output.id === 'volumeCfm')!)).toMatch(/CFM$/)
    expect(() => thermalCoolingFlow(1, 10, 10, 10, 1, 0, 0.001)).toThrow()
  })

  it('matches the critical pressure ratio at Mach 1 and recovers total conditions at rest', () => {
    const sonic = compressibleIsentropicFlow(1.4, 287.05, 300, 100000, 1)
    expect(sonic.temperature).toBeCloseTo(250)
    expect(sonic.pressure / 100000).toBeCloseTo(0.5282818)
    expect(sonic.pressure / 100000).toBeCloseTo(sonic.criticalPressureRatio, 12)
    expect(sonic.velocity).toBe(sonic.soundSpeed)
    expect(compressibleIsentropicFlow(1.4, 287.05, 300, 100000, 0)).toMatchObject({ temperature: 300, pressure: 100000, velocity: 0 })
    expect(() => compressibleIsentropicFlow(1, 287.05, 300, 100000, 1)).toThrow(/比热比/)
  })

  it('handles transparent and optically thick media and screens compute resources', () => {
    expect(radiationOpticalThickness(0, 0, 0.5)).toMatchObject({ opticalThickness: 0, albedo: null, recommendation: expect.stringContaining('S2S') })
    expect(radiationOpticalThickness(2, 1, 2)).toMatchObject({ extinction: 3, opticalThickness: 6, albedo: 1 / 3, recommendation: expect.stringContaining('Rosseland') })
    expect(radiationOpticalThickness(2, 0, 1).recommendation).toContain('P1')
    expect(() => radiationOpticalThickness(-2, 1, 2)).toThrow()
    expect(meshComputeResource(5, 'segregated', 'basic', 100)).toMatchObject({ ramMin: 7.5, ramMax: 9.75, cores: 50, diskMin: 0.6, diskMax: 1.5 })
    expect(meshComputeResource(5, 'coupled', 'multiphase-radiation-species', 100).ramMax).toBe(22.5)
    expect(meshComputeResource(0.01, 'coupled', 'thermal-turbulent', 100).cores).toBe(1)
    expect(() => meshComputeResource(5, 'invalid', 'basic', 100)).toThrow()
  })
})

describe('local material tables', () => {
  it('has ordered cited tables for all ten materials and evaluates reference and interpolated properties', () => {
    expect(materialProperties.filter(table => table.phase === 'fluid')).toHaveLength(5)
    expect(materialProperties.filter(table => table.phase === 'solid')).toHaveLength(5)
    for (const table of materialProperties) {
      expect(table.sources.every(source => source.url.startsWith('https://'))).toBe(true)
      expect(table.rows.every((row, i) => i === 0 || row[0] > table.rows[i - 1][0])).toBe(true)
    }
    const air = evaluateMaterialProperties('air', 300)
    expect(air.rho).toBeCloseTo(1.177, 3)
    expect(air.cp).toBeCloseTo(1006.4, 0)
    expect(air.mu).toBeCloseTo(1.854e-5, 8)
    expect(air.nu).toBeCloseTo(air.mu! / air.rho, 12)
    expect(air.alpha).toBeCloseTo(air.k / (air.rho * air.cp), 12)
    expect(air.Pr).toBeCloseTo(0.707, 2)
    const midpoint = evaluateMaterialProperties('air', 310)
    expect(midpoint.rho).toBeCloseTo((air.rho + evaluateMaterialProperties('air', 320).rho) / 2, 12)
    expect(evaluateMaterialProperties('water', 275).beta).toBeLessThan(0)
    expect(evaluateMaterialProperties('copper', 400)).toMatchObject({ temperatureK: 300, mu: null, warning: expect.stringContaining('300') })
    expect(() => evaluateMaterialProperties('air', 0)).toThrow(/绝对温度/)
  })

  it.each([2, 3, 4])('fits a degree-%i polynomial in Kelvin and exports ordered data', degree => {
    const fit = fitFluentProperty('air', 'k', 250, 600, degree)
    expect(fit.rSquared).toBeGreaterThan(0.99)
    expect(fit.maxRelErrorPct).toBeLessThan(0.6)
    expect(fit.coefficients).toHaveLength(degree + 1)
    expect(fit.piecewiseLinear[0]).toEqual([250, evaluateMaterialProperties('air', 250).k])
    expect(fit.piecewiseLinear.at(-1)?.[0]).toBe(600)
    expect(evaluatePolynomial(fit.coefficients, 425)).toBeCloseTo(evaluateMaterialProperties('air', 425).k, 4)
    expect(fit.fluentText).toMatch(/Piecewise-Linear[\s\S]+Polynomial/)
  })

  it('guards out-of-range fits and flags crossing the water expansion zero', () => {
    expect(() => fitFluentProperty('water', 'k', 200, 300, 3)).toThrow(/有效范围/)
    expect(() => fitFluentProperty('silicon', 'mu', 300, 600, 3)).toThrow(/没有/)
    expect(fitFluentProperty('water', 'beta', 275, 295, 3).warnings).toContainEqual(expect.stringContaining('零值'))
  })
})

describe('Fluent diagnostics', () => {
  it('detects Fluent monitor headers, stability and window statistics', () => {
    const log = parseResidualOrMonitorLog(SAMPLE_CONVERGED_OUT, 6)
    expect(log.status).toBe('converged')
    expect(log.series).toHaveLength(1)
    expect(log.series[0]).toMatchObject({ name: 'outlet-temperature', count: 6, log10ResidualDrop: null })
    expect(log.series[0].mean).toBeCloseTo(302.4275, 4)
    expect(log.series[0].stdDev).toBeGreaterThan(0)
    expect(log.series[0].peakToPeakPct).toBeGreaterThan(0)
    expect(log.series[0].trendSlope).toBeGreaterThan(0)
  })

  it('uses named residual columns, repeated table headers, signed order drop and reset iterations', () => {
    const oscillation = parseResidualOrMonitorLog(SAMPLE_OSCILLATING_LOG)
    expect(oscillation.status).toBe('oscillating')
    expect(oscillation.series[0].name).toBe('continuity')
    expect(oscillation.series[0].log10ResidualDrop).toBeCloseTo(Math.log10(0.012 / 0.0281))
    const table = 'iter continuity energy time/iter\n' + Array.from({ length: 8 }, (_, i) =>
      (i + 1) + ' ' + (0.01 * 1.8 ** i) + ' 1D-08 0:00:01').join('\n')
    expect(parseResidualOrMonitorLog(table).status).toBe('diverging')
    expect(parseResidualOrMonitorLog(table + '\niter continuity energy time/iter\n1 0.01 1e-8 0:00:01').series[0].points).toHaveLength(1)
    expect(parseResidualOrMonitorLog('not a Fluent table').status).toBe('insufficient')
    const initialization = 'Initialize using the hybrid initialization method.\niter scalar-0\n1 1e-5\nHybrid initialization is done.\n'
    const transcript = parseResidualOrMonitorLog(initialization + table + '\n17822 cells, 1 zone ...\n')
    expect(transcript.series.map(series => [series.name, series.points.length])).toEqual([['continuity', 8], ['energy', 8]])
  })

  it('returns actionable mesh checks including missing data and non-positive volumes', () => {
    expect(parseCheckMeshReport(SAMPLE_GOOD_MESH_REPORT)).toMatchObject({ status: 'pass', cells: 185320, negativeVolumes: false })
    const bad = parseCheckMeshReport(SAMPLE_BAD_MESH_REPORT)
    expect(bad).toMatchObject({ status: 'fail', cells: 52480, negativeVolumes: true })
    expect(bad.metrics.find(metric => metric.id === 'skewness')).toMatchObject({ status: 'fail', link: { href: '/ansys-meshing' } })
    expect(parseCheckMeshReport('No negative volumes found.\nCells: 100').status).toBe('warn')
    expect(parseCheckMeshReport('WARNING: negative cell volume detected.').metrics[0]).toMatchObject({ status: 'fail', value: null })
    expect(parseCheckMeshReport('2 tetrahedral cells, zone 2.\n3 hexahedral cells, zone 7.\nWARNING: Mesh check failed.')).toMatchObject({ cells: 5, status: 'fail' })
  })
})

const journalConfig: FluentJournalConfig = {
  inputType: 'case', inputPath: 'C:\\CFD cases\\input.cas.h5', outputStem: 'out', cores: 4,
  iterations: 30, autosaveEvery: 10, meshScale: 0.001, energy: 'on', turbulence: 'kw-sst',
}

describe('Fluent code generators', () => {
  it('creates a versioned steady journal with quoted paths, mesh check, model settings, checkpoint and paired output', () => {
    const result = generateFluentJournal(journalConfig)
    expect(result.launchCommand).toBe('fluent 3ddp -g -t4 -i run.jou')
    expect(result.outputFiles).toEqual(['out.cas.h5', 'out.dat.h5'])
    expect(result.journal).toContain('/file/read-case "C:/CFD cases/input.cas.h5"')
    expect(result.journal).toContain('/mesh/scale 0.001 0.001 0.001\n/mesh/check')
    expect(result.journal).toMatch(/\/define\/models\/energy yes\n\n/)
    expect(result.journal).toContain('/define/models/viscous/kw-sst? yes')
    expect(result.journal).toMatch(/hyb-initialization[\s\S]+data-frequency 10[\s\S]+iterate 30[\s\S]+write-case-data "out.cas.h5"\n\/exit yes/)
    expect(() => generateFluentJournal({ ...journalConfig, inputPath: 'a.msh' })).toThrow()
    expect(() => generateFluentJournal({ ...journalConfig, outputStem: 'out\n/exit yes' })).toThrow()
    const mesh = { ...journalConfig, inputType: 'mesh' as const, inputPath: 'input.msh' }
    expect(generateFluentJournal(mesh).journal).toContain('; /solve/iterate 30')
    expect(generateFluentJournal(mesh).outputFiles).toEqual([])
    expect(generateFluentJournal({ ...mesh, setupJournal: 'case-settings.jou' }).journal).toContain('\n/solve/iterate 30')
  })

  it('uses valid field variables and units for all named expression presets', () => {
    expect(generateNamedExpression('pipe-velocity').expression).toMatch(/2 \* 1 \[m\/s\].+Position\.y.+Position\.z/)
    expect(generateNamedExpression('sinusoidal-inlet', { period: 2 }).expression).toContain('sin(2 * PI * Time / (2 [s]))')
    expect(generateNamedExpression('ramped-heat-flux').expression).toContain('[W m^-2]')
    expect(generateNamedExpression('linear-viscosity').expression).toContain('StaticTemperature')
    expect(generateNamedExpression('linear-density').expression).toContain('[kg m^-3 K^-1]')
    expect(() => generateNamedExpression('linear-density', { slope: -1 })).toThrow(/非正/)
    expect(() => generateNamedExpression('sinusoidal-inlet', { amplitude: 3 })).toThrow(/振幅/)
  })

  it('emits all seven UDF variants and validates identifiers and piecewise point order', () => {
    const variants: [FluentUdfTemplate, string, string][] = [
      ['parabolic-profile', 'DEFINE_PROFILE', 'F_CENTROID'],
      ['power-law-profile', 'DEFINE_PROFILE', 'pow('],
      ['time-ramp-profile', 'DEFINE_PROFILE', 'CURRENT_TIME'],
      ['polynomial-property', 'DEFINE_PROPERTY', 'C_T(cell, thread)'],
      ['piecewise-property', 'DEFINE_PROPERTY', 'temperatures[]'],
      ['volumetric-heat-source', 'DEFINE_SOURCE', 'dS[eqn] = 0.0'],
      ['porous-momentum-sink', 'DEFINE_SOURCE', 'C_MU_L(cell, thread)'],
    ]
    for (const [template, macro, expected] of variants) {
      const result = generateFluentUdf(template)
      expect(result.code).toContain('#include "udf.h"')
      expect(result.code).toContain(macro)
      expect(result.code).toContain(expected)
      expect(result.checklist).toHaveLength(3)
    }
    expect(generateFluentUdf('porous-momentum-sink', { momentumComponent: 'y' }).code).toContain('const real ui = v;')
    expect(() => generateFluentUdf('piecewise-property', { points: [[300, 1], [300, 2]] })).toThrow(/递增/)
    expect(() => generateFluentUdf('parabolic-profile', { name: 'x)\n{' })).toThrow(/函数名/)
  })
})

const boundaryLayer = { targetYPlus: 1, firstLayerMm: 0.08, layers: 10, growthRate: 1.2, totalThicknessMm: 2.1 }
const inletTurbulence = { velocity: 4, intensityPct: 5, hydraulicDiameterM: 0.2, k: 0.06, omega: 32, viscosityRatio: 42 }

beforeEach(() => sessionStorage.clear())
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('session handoff and report exports', () => {
  it('merges independent calculator updates and handles malformed storage or rejected writes', () => {
    sessionStorage.setItem(CFD_WORKBENCH_SYNC_KEY, '{bad-json')
    expect(readCfdWorkbenchSync()).toEqual({})
    expect(writeCfdWorkbenchSync({ boundaryLayer })).toBe(true)
    expect(writeCfdWorkbenchSync({ inletTurbulence })).toBe(true)
    expect(readCfdWorkbenchSync()).toEqual({ boundaryLayer, inletTurbulence })
    expect(writeCfdWorkbenchSync({ boundaryLayer: { ...boundaryLayer, layers: 1.5 } })).toBe(false)
    expect(clearCfdWorkbenchSync('boundaryLayer')).toBe(true)
    expect(readCfdWorkbenchSync()).toEqual({ inletTurbulence })
    expect(clearCfdWorkbenchSync()).toBe(true)
    expect(readCfdWorkbenchSync()).toEqual({})
  })

  it('exports selected items and example provenance in Markdown and versioned JSON', () => {
    const input = { project: '短管', caseName: '工况 A', notes: '第一行\n第二行', checked: { mesh: true }, synced: { boundaryLayer }, parameterSource: 'example' as const }
    expect(buildSimulationChecklistMarkdown(input)).toMatch(/示例参数[\s\S]+0\.08 mm[\s\S]+求解前[\s\S]+- \[x\] 核对网格[\s\S]+求解后[\s\S]+> 第一行\n> 第二行/)
    const result = JSON.parse(buildSimulationChecklistJson(input))
    expect(result).toMatchObject({ version: 1, project: '短管', parameterSource: 'example', synced: { boundaryLayer } })
    expect(result.preRun[0]).toMatchObject({ id: 'mesh', checked: true })
    expect(result.postRun[0].checked).toBe(false)
  })
})

function CurrentPath() {
  const location = useLocation()
  return <span data-testid="toolkit-url">{location.pathname + location.search}</span>
}

function visit(query = '') {
  return render(<MemoryRouter initialEntries={['/cfd-toolkit' + query]}><CfdToolkitPage /><CurrentPath /></MemoryRouter>)
}

function openTab(name: string | RegExp) {
  fireEvent.click(screen.getByRole('tab', { name }))
  return within(screen.getByRole('tabpanel', { name }))
}

describe('toolkit interactions', () => {
  it('fits locally, switches URL-backed tabs and loads both kinds of Fluent diagnostic samples', async () => {
    visit('?tab=properties&source=test')
    const properties = within(screen.getByRole('tabpanel', { name: /物性库/ }))
    expect(properties.getByRole('img', { name: '物性表值与多项式拟合曲线' })).toBeInTheDocument()
    fireEvent.change(properties.getByLabelText('材料'), { target: { value: 'water' } })
    fireEvent.change(properties.getByLabelText('查询温度 (K)'), { target: { value: '400' } })
    expect(properties.getByText(/按边界 370 K/)).toBeInTheDocument()
    fireEvent.change(properties.getByLabelText('多项式阶数'), { target: { value: '4' } })
    expect(properties.getByText('决定系数 R²')).toBeInTheDocument()
    const diagnostics = openTab(/残差与网格/)
    expect(screen.getByTestId('toolkit-url')).toHaveTextContent('/cfd-toolkit?tab=diagnostics&source=test')
    fireEvent.click(diagnostics.getByRole('button', { name: '载入稳定监测示例' }))
    expect(await diagnostics.findByRole('img', { name: '监测量曲线' })).toBeInTheDocument()
    const file = new File(['placeholder'], 'history.trn', { type: 'text/plain' })
    Object.defineProperty(file, 'text', { value: async () => SAMPLE_OSCILLATING_LOG })
    fireEvent.change(diagnostics.getByLabelText(/上传或拖入/), { target: { files: [file] } })
    expect(await diagnostics.findByText('已载入 history.trn')).toBeInTheDocument()
    expect(await diagnostics.findByRole('img', { name: '残差曲线' })).toBeInTheDocument()
    expect(diagnostics.getAllByText('存在振荡').length).toBeGreaterThan(0)
    fireEvent.click(diagnostics.getByRole('button', { name: 'Check Mesh 网格报告诊断' }))
    fireEvent.click(diagnostics.getByRole('button', { name: '载入良好网格示例' }))
    expect((await diagnostics.findAllByText('通过初筛')).length).toBeGreaterThan(0)
    fireEvent.click(diagnostics.getByRole('button', { name: '载入问题网格示例' }))
    expect((await diagnostics.findAllByText('存在严重问题')).length).toBeGreaterThan(0)
    expect(diagnostics.getAllByRole('link', { name: /Ansys Meshing/ })[0]).toHaveAttribute('href', '/ansys-meshing')
    expect(openTab(/脚本/).getByRole('heading', { name: 'Journal 预览' })).toBeInTheDocument()
    expect(openTab(/核查单/).getByRole('heading', { name: '联动参数' })).toBeInTheDocument()
  })

  it('copies generated expressions and downloads both source files and checklist formats', async () => {
    const clipboard = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { clipboard: { writeText: clipboard } }))
    const download = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    const createObjectUrl = vi.fn<(blob: Blob) => string>().mockReturnValue('blob:toolkit-test')
    vi.stubGlobal('URL', class extends URL {
      static createObjectURL = createObjectUrl
      static revokeObjectURL = vi.fn()
    })
    visit('?tab=codegen')
    const code = within(screen.getByRole('tabpanel', { name: /脚本/ }))
    fireEvent.click(code.getByRole('button', { name: '下载 run.jou' }))
    fireEvent.click(code.getByRole('button', { name: 'Named Expressions' }))
    fireEvent.change(code.getByLabelText('表达式预设'), { target: { value: 'sinusoidal-inlet' } })
    fireEvent.click(code.getByRole('button', { name: '复制代码' }))
    await waitFor(() => expect(clipboard).toHaveBeenCalledWith(expect.stringContaining('sin(')))
    fireEvent.click(code.getByRole('button', { name: 'UDF .c 模板' }))
    fireEvent.change(code.getByLabelText('UDF 模板'), { target: { value: 'volumetric-heat-source' } })
    expect(code.getByText(/DEFINE_SOURCE\(volumetric_heat_source/)).toBeInTheDocument()
    fireEvent.click(code.getByRole('button', { name: '下载 fluent_udf.c' }))
    const checklist = openTab(/核查单/)
    act(() => { writeCfdWorkbenchSync({ boundaryLayer }) })
    expect(checklist.getByText(/0\.08 mm/)).toBeInTheDocument()
    fireEvent.click(checklist.getByRole('button', { name: '载入参数示例' }))
    fireEvent.change(checklist.getByLabelText('项目'), { target: { value: '冷板' } })
    fireEvent.click(checklist.getByRole('checkbox', { name: /核对网格单位/ }))
    fireEvent.click(checklist.getByRole('button', { name: '下载 Markdown' }))
    fireEvent.click(checklist.getByRole('button', { name: '下载 JSON' }))
    expect(download.mock.instances.map(instance => (instance as HTMLAnchorElement).download)).toEqual([
      'run.jou', 'fluent_udf.c', 'cfd-checklist.md', 'cfd-checklist.json',
    ])
    expect(createObjectUrl.mock.calls.map(([blob]) => (blob as Blob).type)).toEqual([
      'text/plain;charset=utf-8', 'text/plain;charset=utf-8', 'text/markdown;charset=utf-8', 'application/json;charset=utf-8',
    ])
  })
})
