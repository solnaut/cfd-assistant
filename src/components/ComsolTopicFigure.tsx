import type { ComsolReferenceEntry } from '../models/comsolReference'

const diagrams = {
  coupling: { title: '电流损耗到温度的传递', items: ['Electric Currents', 'J · E', 'Heat Transfer'], caption: '电场 → 体热源 → 温度' },
  union: { title: '联合体共享边界，装配体使用边界对', items: ['Union', 'Shared topology', 'Assembly pairs'], caption: '联合体的域共享界面。装配体的两个边界由边界对连接。' },
  solver: { title: '非线性迭代和线性系统求解', items: ['Variable groups', 'Linear solver', 'Update'], caption: '先组织变量组，再求解组内线性系统并更新变量。' },
  heating: { title: '母排热量从体内传向外部', items: ['Joule loss', 'Conduction', 'Surface cooling'], caption: '内部焦耳热通过导热扩散，外表面向环境散热。' },
  layers: { title: '壁面法向网格层', items: ['Wall', 'First cell', 'Core mesh'], caption: '从壁面向流场主体逐步增大层厚。' },
  sweep: { title: '一组输入对应一组解', items: ['V₁ → T₁', 'V₂ → T₂', 'V₃ → T₃'], caption: '逐点调整参数，用相同指标比较各工况的温度。' },
}

export function ComsolTopicFigure({ figure }: { figure: NonNullable<ComsolReferenceEntry['figure']> }) {
  const diagram = diagrams[figure]
  return <figure className="cs-topic-figure"><svg role="img" aria-label={diagram.title} viewBox="0 0 340 105">
    <rect x="1" y="1" width="338" height="103" rx="14" fill="#edf3f6" />
    {figure === 'layers' ? <g stroke="#277f77" fill="#c2e4d9">
      {[22, 12, 7, 5, 3].reduce<{ top: number; rows: { y: number; h: number }[] }>((acc, h) =>
        ({ top: acc.top + h, rows: [...acc.rows, { y: acc.top, h }] }), { top: 11, rows: [] }).rows.map(({ y, h }) =>
        <rect key={y} x="47" y={y} width="244" height={h} />)}
      <path d="M45 61h248" stroke="#294152" strokeWidth="5" />
    </g> : figure === 'sweep' ? <g fill="none" stroke="#3a8d84" strokeWidth="3">
      <path d="M48 61h245M48 61V12" stroke="#7797a7" strokeWidth="1.5"/><path d="M59 54q90 0 212-40"/>
      {[[74,53],[160,42],[245,23]].map(([x, y]) => <circle key={x} cx={x} cy={y} fill="#ecb870" r="4"/>)}
    </g> : <g fill="none" stroke="#397b8c" strokeWidth="2"><path d="M69 38h202m-9-7 9 7-9 7"/>
      {[62, 170, 278].map((x, i) => <rect key={x} x={x-19} y="21" width="38" height="34" rx="9" fill={['#86b7d2','#efbd77','#a1d1c4'][i]} />)}
    </g>}
    <g textAnchor="middle" fontSize="11" fontFamily="system-ui" fill="#284156">{diagram.items.map((label, i) => <text key={label} x={62 + i * 108} y="85">{label}</text>)}</g>
  </svg><figcaption>{diagram.caption}</figcaption></figure>
}
