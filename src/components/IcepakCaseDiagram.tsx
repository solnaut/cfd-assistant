import { icepakCase, icepakResultViews } from '../knowledge/icepakLesson'
import type { IcepakView } from '../models/icepakLesson'

export function IcepakCaseDiagram({ view, values, showFan, caption }: {
  view: IcepakView
  values: Record<string, string>
  showFan: boolean
  caption?: string
}) {
  const resultView = icepakResultViews.find(({ id }) => id === view)
  const label = resultView?.title ?? (view === 'mesh' ? '板组网格截面' : '机箱模型')

  return (
    <figure className="icepak-figure">
      <div className="icepak-figure-title"><strong>{label}</strong><span>教学示意 · X–Z 视图</span></div>
      <div className={`icepak-cabinet icepak-view-${view}`} data-mesh={values.meshPreset}
        role="img" aria-label={`${label}示意，左侧进风，右侧出风，板组位于机箱内。`}>
        <div className="icepak-domain" data-added={Boolean(values.cabinet)}>
          <div className="icepak-block" data-added={Boolean(values.block)}><span>绝热块</span></div>
          <div className="icepak-boards" data-added={Boolean(values.boards)}>
            {Array.from({ length: icepakCase.boardCount }, (_, index) => <span key={index} />)}
          </div>
          <div className="icepak-fan" data-added={showFan}><span>进风扇</span></div>
          <div className="icepak-grille" data-added={Boolean(values.grille)}><span>格栅</span></div>
          {view === 'mesh' && <div className="icepak-grid" />}
          {view === 'velocity' && (
            <div className="icepak-vectors">{Array.from({ length: 5 }, (_, index) => <span key={index}>→</span>)}</div>
          )}
        </div>
        <div className="icepak-axes" aria-hidden="true"><span>↑ Z</span><span>→ X</span></div>
      </div>
      <figcaption>
        {view === 'temperature' && <span className="icepak-legend">低温 <i aria-hidden="true" /> 高温</span>}
        {caption ?? (resultView ? '结果为示意，实际数值需在 Icepak 中求解。' : '虚线表示待配置对象，图形用于说明位置关系。')}
      </figcaption>
    </figure>
  )
}
