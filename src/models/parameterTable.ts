// Only a numeric matrix literal with an optional scalar factor is recognized.
// Never execute MATLAB expressions or evaluate user input as JavaScript.
export function parameterTable(text:string):number[][]{
  const match=text.trim().match(/^(?:([+-]?[\d.eE+-]+)\s*\*\s*)?\[([\d.,;+\seE-]+)\]$/)
  if(!match)return []
  const scale=Number(match[1]??1)
  const rows=match[2].trim().split(/\s*;\s*/).map(row=>row.split(/[,\s]+/).map(x=>scale*Number(x)))
  return rows.length>1&&rows.every(r=>r.length===rows[0].length&&r.every(Number.isFinite))?rows:[]
}
export function tableLine(rows:number[][],col:number){
  const ys=rows.map(row=>row[col])
  const low=Math.min(...ys),high=Math.max(...ys)
  const points=ys.map((y,i)=>[10+380*i/(ys.length-1),high===low?90:165-150*(y-low)/(high-low)].join(',')).join(' ')
  return {low,high,points}
}
