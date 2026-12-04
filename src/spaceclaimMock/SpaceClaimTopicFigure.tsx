import { type SpaceClaimReference } from '../models/spaceclaimReference'

export function SpaceClaimTopicFigure({ figure }: { figure: NonNullable<SpaceClaimReference['figure']> }) {
  const names = { volume: '开口与内部流体域', enclosure: '包围体与物体间距', share: '两域的共享界面', repair: '去除局部小特征' }
  return <svg className="sc-topic-figure" viewBox="0 0 260 128" role="img" aria-label={names[figure]}>
    <rect x="1" y="1" width="258" height="126" rx="9" fill="#edf5f6" stroke="#d2e3e6" />
    {figure === 'volume' && <>
      <path d="M30 73h81V39h42v34h78v32H30z" fill="#799ab2" />
      <path d="M32 81h90V40h20v41h88v16H32z" fill="#3dc4b4" />
      <path d="M30 73v32m123-66h-42m120 34v32" stroke="#dd9450" strokeWidth="4" />
      <text x="111" y="25">Seed &amp; caps</text>
    </>}
    {figure === 'enclosure' && <>
      <path d="M35 43l54-22h131l-49 22zm136 0h49v59l-49 14H35V43h136z" fill="#d2efed" stroke="#4d9a9e" strokeDasharray="4 3" />
      <path d="M62 75h48V57h28v18h49v22H62z" fill="#799ab2" />
      <path d="M39 85h21m-15-5-5 5 5 5m8-10 5 5-5 5" stroke="#b4642e" fill="none" />
      <text x="87" y="113">Far-field cushion</text>
    </>}
    {figure === 'share' && <>
      <path d="M34 36h94v59H34z" fill="#799ab2" /><path d="M132 36h94v59h-94z" fill="#54c0b3" />
      <path d="M128 36v59m4-59v59" stroke="#ab56a4" strokeWidth="3" />
      <path d="M34 65h192m-146-29v59m100-59v59" stroke="#f4f6f7" strokeWidth="1.5" />
      <text x="95" y="113">Shared interface</text>
    </>}
    {figure === 'repair' && <>
      <path d="M22 93V41h46v15h29v37z" fill="#799ab2" />
      <path d="M68 41v15h29" stroke="#c98838" strokeWidth="4" fill="none" />
      <path d="M109 64h30v-7l13 12-13 12v-7h-30z" fill="#4c9fa4" />
      <path d="M167 93V53h67v40z" fill="#799ab2" />
      <text x="75" y="113">Feature size review</text>
    </>}
  </svg>
}

