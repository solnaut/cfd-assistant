export type SignalConfig = {
  name:string
  log:boolean
  test:boolean
  description:string
  decimation:number
  limit:number
  viewer:boolean
}
export type Condition = '>'|'<'|'>='|'<='|'=='|'!='
export type Breakpoint = {signal:number,op:Condition,value:number,enabled:boolean}
export type Studio = {
  selected:number
  signals:SignalConfig[]
  breaks:Breakpoint[]
  pause:string
  trace:'source'|'destination'|''
  values:boolean
}
export type StudioProps = {
  studio:Studio
  patch:(changes:Partial<Studio>)=>void
}
