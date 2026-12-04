import { useState } from 'react'
import { controlFields, globalFields, outline, selectionNodeFields } from '../knowledge/ansysMeshingLesson'
import { detailsZh } from '../knowledge/ansysMeshingReference/catalog'
import { slug } from '../knowledge/ansysMeshingReference'
import type { Language, MeshEstimate, MeshingCase, Value } from '../models/ansysMeshingLesson'
import { MeshReadout } from './AnsysMeshingBottomPane'
import { Fields, Tabs } from './AnsysMeshingControls'
import { label } from './meshingLanguage'
import { AnsysMeshingIcon } from './AnsysMeshingIcons'

export type DetailsTab = keyof typeof detailsZh
const branches = [...new Set([...outline.map(({parent})=>parent).filter((id):id is string=>Boolean(id)),'mesh','selections'])]
interface Props {
  model:MeshingCase;language:Language;node:string;select:(id:string)=>void;tab:DetailsTab;setTab:(tab:DetailsTab)=>void
  stale:boolean;generated:boolean;estimate:MeshEstimate;updateSetting:(key:string,value:Value)=>void
  updateControl:(id:string,key:string,value:Value)=>void;suppressControl:(id:string,value:boolean)=>void
  updateProperty:(id:string,key:string,value:Value)=>void;deleteControl:()=>void;openSizing:()=>void
}

export function AnsysMeshingOutline({model,language,node,select,stale,generated,deleteControl}:Props) {
  const [query,setQuery]=useState('')
  const [collapsed,setCollapsed]=useState<string[]>([])
  const controls=model.controls.map(({id,kind,suppressed})=>({id,label:kind,zh:kind,parent:'mesh',icon:'control-'+slug(kind),suppressed}))
  const custom=model.customSelections.map((id)=>({id,label:String(model.properties[id]?.label||id),zh:'自定义面组',parent:'selections',icon:'custom-selection',suppressed:false}))
  const items=outline.map(({id,label:en,zh,parent})=>({id,label:String(model.properties[id]?.label||en),zh,parent,icon:id==='coordinates'?'node-coordinates':id,suppressed:model.properties[id]?.suppressed===true}))
  items.splice(items.findIndex(({id})=>id==='mesh')+1,0,...controls)
  items.push(...custom)
  const nodes=new Map(items.map((item)=>[item.id,item]))
  const ancestry=(id:string)=>{
    const ancestors:string[]=[]
    let parent=nodes.get(id)?.parent
    while(parent){ancestors.push(parent);parent=nodes.get(parent)?.parent}
    return ancestors
  }
  const term=query.trim().toLowerCase()
  const matches=new Set(items.filter(({label:en,zh})=>[en,zh].join(' ').toLowerCase().includes(term)).flatMap(({id})=>[id,...ancestry(id)]))
  return <section className="am-outline" aria-label="Outline">
    <header><strong>Outline</strong><div><button type="button" aria-label="Expand All" title="Expand All" onClick={()=>setCollapsed([])}>⊞</button>
      <button type="button" aria-label="Collapse All" title="Collapse All" onClick={()=>setCollapsed(branches)}>⊟</button>
      <button type="button" aria-label="Delete Control" title="Delete Control" disabled={!model.controls.some(({id})=>id===node)} onClick={deleteControl}>×</button></div></header>
    <input type="search" value={query} onChange={(event)=>setQuery(event.target.value)} aria-label="Search Outline" placeholder="查找对象"/>
    <ul className="am-tree" aria-label="Mesh outline nodes">{items.filter(({id})=>term?matches.has(id):!ancestry(id).some((parent)=>collapsed.includes(parent))).map(({id,label:en,zh,icon,suppressed})=>{
      const branch=branches.includes(id)
      const hidden=collapsed.includes(id)
      const meshNode=id==='mesh'||controls.some((control)=>control.id===id)
      const symbol=suppressed?'✕':meshNode&&(stale||!generated)?'⚡':'✓'
      const status=suppressed?'Suppressed':meshNode&&stale?'Needs update':meshNode&&!generated?'Not generated':'Up to date'
      return <li key={id} style={{paddingInlineStart:Math.min(ancestry(id).length,4)*10}} data-selected={node===id}>
        {branch?<button type="button" className="am-tree-toggle" aria-label={(hidden?'Expand ':'Collapse ')+en} aria-expanded={!hidden}
          onClick={()=>setCollapsed((old)=>hidden?old.filter((value)=>value!==id):[...old,id])}>{hidden?'▸':'▾'}</button>:<span className="am-tree-toggle"/>}
        <button type="button" className="am-node" data-outline-node={id} aria-label={en} aria-current={node===id?true:undefined} onClick={()=>select(id)}>
          <AnsysMeshingIcon name={icon}/><span>{label(language,en,zh)}</span><span className="am-node-status" data-status={status} aria-label={status} title={status}>{symbol}</span>
        </button>
      </li>
    })}</ul>
    {!matches.size&&<p>未找到匹配对象。</p>}
  </section>
}
export function AnsysMeshingDetails(props:Props) {
  const {model,language,node,tab,setTab,estimate,generated,stale,updateSetting,updateControl,suppressControl,updateProperty,select,openSizing}=props
  const control=model.controls.find(({id})=>id===node)
  const item=outline.find(({id})=>id===node)
  const title=control?.kind||String(model.properties[node]?.label||item?.label||'Named Selection')
  const schema=item?.fields ?? (model.customSelections.includes(node)?selectionNodeFields:[])
  const activeCount=model.controls.filter((c)=>!c.suppressed).length
  const statRows:[string,string,string][] = [
    ['Nodes','节点数',estimate.nodes.toLocaleString('en-US')],
    ['Elements','单元数',estimate.elements.toLocaleString('en-US')],
    ['Surface Faces','表面网格数',estimate.surfaceFaces.toLocaleString('en-US')],
    ['Active Method','主体方法',estimate.method],
    ['Active Controls','启用局部控制',`${activeCount} / ${model.controls.length}`],
    ['Inflation Layers','边界层数',`${estimate.layerHeightsMm.length} layers`],
    ['First Layer Height','首层厚度',`${estimate.firstLayerHeightMm.toFixed(4)} mm`],
    ['Total BL Thickness','边界层总厚',`${estimate.inflationTotalThicknessMm.toFixed(3)} mm`],
    ['Estimated y+','估算 y+',estimate.estimatedYPlus.toFixed(2)],
    ['Min Orthogonal Quality','最小正交质量',estimate.minOrthogonalQuality.toFixed(3)],
    ['Avg Orthogonal Quality','平均正交质量',estimate.avgOrthogonalQuality.toFixed(3)],
    ['Max Skewness','最大偏斜度',estimate.maxSkewness.toFixed(3)],
    ['Max Aspect Ratio','最大长宽比',estimate.maxAspectRatio.toFixed(2)],
    ['Solver Readiness','求解就绪判定',estimate.readiness],
  ]
  return <section className="am-details" aria-label={`Details of "${title}"`}>
    <header><strong>Details of "{title}"</strong><span className="am-details-tag">{node==='mesh'?tab:control?control.suppressed?'Suppressed':'Active':'Object'}</span></header>
    {node==='mesh'?<Tabs name="Mesh Details tabs" tabs={detailsZh} active={tab} change={setTab} language={language}>
      <div className="am-prop-section-bar"><span>▾ {label(language,tab,detailsZh[tab])}</span><small>{tab==='Statistics'?'Read-only':'Property | Value'}</small></div>
      {tab==='Statistics'?<>
        <MeshReadout estimate={estimate} state={stale?'Stale mesh statistics':generated?'Generated mesh statistics':'Estimated mesh statistics'}/>
        <dl className="am-prop-table">{statRows.map(([en,zh,val])=><div key={en}><dt>{label(language,en,zh)}</dt><dd>{val}</dd></div>)}</dl>
      </>
        :<Fields key={tab} schema={globalFields[tab]} values={model.settings} language={language} change={updateSetting}/>}
      {tab==='Inflation'&&<div className="am-detail-actions"><button type="button" onClick={()=>select(model.controls.find(({kind})=>kind==='Inflation')?.id??'mesh')}>Select Inflation Control</button></div>}
      {tab==='Sizing'&&<div className="am-detail-actions"><button type="button" onClick={openSizing}>Insert Sizing</button></div>}
    </Tabs>:control?<div className="am-detail-body">
      <div className="am-prop-section-bar"><span>▾ {label(language,'Scope & Definition','作用域与定义')}</span><small>{control.kind}</small></div>
      <label className="am-field"><span>{label(language,'Suppressed','抑制')}</span><input type="checkbox" checked={control.suppressed} onChange={(event)=>suppressControl(control.id,event.target.checked)}/></label>
      <Fields key={control.id} schema={controlFields[control.kind].filter(({key})=>
        (key!=='algorithm'||control.values.method==='Tetrahedrons') &&
        (key!=='sweepSrcTrg'||control.values.method==='Sweep') &&
        (key!=='mappedMeshType'||control.values.method==='MultiZone') &&
        (control.kind!=='Edge Sizing'||key!=='divisions'&&key!=='elementSize'||(key==='divisions')===(control.values.type==='Number of Divisions')) &&
        (control.kind!=='Inflation'||!['totalThickness','firstLayerHeight','firstAspectRatio'].includes(key)||
          key===({ 'First Layer Thickness':'firstLayerHeight','Total Thickness':'totalThickness','First Aspect Ratio':'firstAspectRatio' }[String(control.values.option)]))
      )} values={control.values} language={language} change={(key,value)=>updateControl(control.id,key,value)}/>
    </div>:<div className="am-detail-body">
      <div className="am-prop-section-bar"><span>▾ {label(language,'Definition','节点属性')}</span><small>{title}</small></div>
      <Fields key={node} schema={schema} values={model.properties[node]??{}} language={language} change={(key,value)=>updateProperty(node,key,value)}/>
      {outline.filter(({parent})=>parent===node).length>0 && <div className="am-detail-children">
        <small>{label(language,'Child Objects','子级对象')}</small>
        <div className="am-detail-actions">{outline.filter(({parent})=>parent===node).map(({id,label:en,zh})=><button type="button" key={id} onClick={()=>select(id)}>{label(language,en,zh)}</button>)}</div>
      </div>}
    </div>}
  </section>
}
