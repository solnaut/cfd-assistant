import type { ResponseRun } from '../models/matlabLesson'
import type { Breakpoint, Condition, Studio } from '../models/studio'

export function initialStudio():Studio {
  return { selected:2, breaks:[], pause:'', trace:'', values:false,
    signals:['P','K·P','ΔT'].map(name=>({name,log:false,test:false,description:'',decimation:1,limit:0,viewer:false})) }
}

export const comparisons:Record<Condition,(x:number,y:number)=>boolean> = {
  '>':(x,y)=>x>y,'<':(x,y)=>x<y,'>=':(x,y)=>x>=y,'<=':(x,y)=>x<=y,'==':(x,y)=>x===y,'!=':(x,y)=>x!==y,
}

export function sample(run:ResponseRun,signal:number,index:number) {
  if(signal===2)return run.dT[index]
  const {P,K,t0,dt}=run.params
  if(index<Math.round(t0/dt))return 0
  return signal===0?P:K*P
}

export function firstMatch(run:ResponseRun,b:Breakpoint) {
  return run.t.findIndex((_,i)=>comparisons[b.op](sample(run,b.signal,i),b.value))
}

export function pauseAt(run:ResponseRun,studio:Studio){
  const start=studio.pause===''?-1:run.t.findIndex(t=>t>=Number(studio.pause))
  return studio.breaks.filter(b=>b.enabled).reduce((first,b)=>{
    const i=firstMatch(run,b)
    return i>=0&&(first===-1||i<first)?i:first
  },start)
}

export function loggedSamples(run:ResponseRun,studio:Studio,index:number) {
  const s=studio.signals[index]
  const steps=run.t.map((_,i)=>i).filter(i=>i%s.decimation===0)
  return steps.slice(-s.limit).map(i=>[run.t[i],sample(run,index,i)])
}
