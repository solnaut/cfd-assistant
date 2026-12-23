export type Port = [label:string,domain:string]
export type Choice = [id:string,en:string,zh:string]
export type Field = [id:string,en:string,zh:string,initial:string,unit:string,choices:Choice[],group:string,groupZh:string]
export type State = [id:string,en:string,zh:string,value:string,unit:string,priority:string,specify:string,nominal:string,nominalUnit:string]
export type InstalledBlock = {
  id:string,name:string,zh:string,path:string,params:Field[],states:State[],ports:Port[]
}
export type Settings = Record<string,string>
export type Catalog = {units:Record<string,string[]>,blocks:InstalledBlock[]}
