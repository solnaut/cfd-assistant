import type { AnsysMeshingReference } from '../models/ansysMeshingReference'

export function AnsysMeshingTopicFigure({kind}:{kind:NonNullable<AnsysMeshingReference['figure']>}) {
  const caption = {methods:'四面体表面与扫掠表面',inflation:'壁面首层和增长层',quality:'分布尾部与最差单元',contacts:'流体与固体接触界面'}[kind]
  return <figure className="am-topic-figure"><svg viewBox="0 0 250 95" role="img" aria-label={caption}>
    <rect width="250" height="95" rx="8" fill="#eaf2ee"/>
    {kind==='methods'&&<><path d="M15 16H112V75H15ZM137 16H235V75H137Z" fill="#a5cfc7" stroke="#336878"/>
      <path d="M15 16 45 40 15 75 75 55 112 75 103 31 112 16 45 40 75 55 103 31 45 40 75 16 75 55M137 35H235M137 55H235M163 16V75M188 16V75M213 16V75" fill="none" stroke="#356777"/></>}
    {kind==='inflation'&&<><path d="M13 78H237V87H13Z" fill="#2d6373"/><path d="M13 70H237V77H13Z" fill="#e3a35d"/><path d="M13 58H237V69H13Z" fill="#e6bf74"/><path d="M13 40H237V57H13Z" fill="#abd1b4"/><path d="M13 15H237V39H13Z" fill="#7dbcb3"/><path d="M50 15V77M92 15V77M135 15V77M180 15V77M218 15V77" stroke="#fff"/></>}
    {kind==='quality'&&<><path d="M15 15V76H237" fill="none" stroke="#294958"/>{[7,9,13,17,27,42,57,55,35,19].map((height,index)=><rect key={index} x={21+21*index} y={76-height} width="16" height={height} fill={index<3?'#d28b59':'#398c87'}/>)}</>}
    {kind==='contacts'&&<><path d="M15 16H121V75H15Z" fill="#a6d6cf"/><path d="M129 16H235V75H129Z" fill="#8fabc5"/><path d="M125 10V81" stroke="#ca864d" strokeWidth="3" strokeDasharray="5 4"/><path d="M30 16V75M65 16V75M98 16V75M145 16V75M170 16V75M208 16V75M15 45H235" stroke="#507b86" fill="none"/></>}
  </svg><figcaption>{caption} · 示意</figcaption></figure>
}
