import { useState } from 'react'
import { EngineeringChart, type ChartSeries } from './EngineeringChart'
import { IcepakCaseDiagram } from './IcepakCaseDiagram'
import type { IcepakVisual } from '../models/icepakReference'

const cabinetObjects = { cabinet: 'yes', block: 'yes', boards: 'yes', grille: 'yes' }

const fanSeries: ChartSeries[] = [
  { name: '风扇提供的压升', color: '#146c82', points: [
    { x: 0, y: 1 }, { x: 0.3, y: 0.9 }, { x: 0.6, y: 0.56 }, { x: 0.8, y: 0.31 }, { x: 1, y: 0 },
  ] },
  { name: '机箱流道需要的压差', color: '#a65a24', dashed: true, points: [
    { x: 0, y: 0 }, { x: 0.3, y: 0.14 }, { x: 0.6, y: 0.56, label: '工作点' }, { x: 0.8, y: 0.88 }, { x: 1, y: 1.28 },
  ] },
]

const convergenceSeries: ChartSeries[] = [
  { name: '残差（各自归一化）', color: '#146c82', points: [
    { x: 0, y: 1 }, { x: 25, y: 0.45 }, { x: 50, y: 0.17 }, { x: 100, y: 0.035 }, { x: 150, y: 0.018 },
  ] },
  { name: '板上测点温升（各自归一化）', color: '#a65a24', points: [
    { x: 0, y: 0 }, { x: 25, y: 0.28 }, { x: 50, y: 0.46 }, { x: 100, y: 0.64 }, { x: 150, y: 0.86 },
  ] },
]

export function IcepakTopicFigure({ visual }: { visual: IcepakVisual }) {
  const [meshPreset, setMeshPreset] = useState('coarse')

  if (visual === 'fan-curve') return (
    <div className="icepak-topic-visual">
      <EngineeringChart title="风扇工作点示意" xLabel="相对体积流量" yLabel="相对压差" series={fanSeries} />
      <p>交点表示风扇提供的压升刚好抵消机箱流阻。若换成更密的格栅，机箱阻力可能上升，应重新找交点。曲线仅用于讲解工作点。</p>
    </div>
  )

  if (visual === 'convergence') return (
    <div className="icepak-topic-visual">
      <EngineeringChart title="残差下降与温度稳定是两项检查" xLabel="迭代步" yLabel="示意归一化值" series={convergenceSeries} />
      <p>图中残差已经很低，板温仍在上升。此时要继续看温度趋势，并核对进出质量流量与热量收支。曲线为示意。</p>
    </div>
  )

  if (visual === 'pcb') return (
    <figure className="icepak-topic-visual icepak-cross-section">
      <div className="icepak-visual-heading">PCB 层叠剖面示意</div>
      <div className="icepak-layer-diagram" role="img" aria-label="铜层与绝缘基材交替排布，过孔贯穿板厚并连接铜层。">
        <div className="icepak-layer-stack">
          <span>表层铜 · 热量可沿板面扩散 →</span>
          <span>绝缘基材</span>
          <span>内层铜</span>
          <span>绝缘基材</span>
          <span>底层铜</span>
          <i className="icepak-layer-via" />
        </div>
        <span className="icepak-layer-direction">过孔<br />↓<br />板厚方向</span>
      </div>
      <figcaption>板面内沿铜层传热，穿过板厚时还要经过基材。镀铜过孔可形成另一条沿板厚的导热通道。示意未按层厚比例绘制。</figcaption>
    </figure>
  )

  if (visual === 'heat-path') return (
    <figure className="icepak-topic-visual icepak-cross-section">
      <div className="icepak-visual-heading">从芯片到空气的两条传热路径</div>
      <div className="icepak-heat-path" role="img" aria-label="同一发热芯片可经封装顶部和散热器传热，也可经封装底部与电路板传热。">
        <strong>发热芯片</strong>
        <div><span>经封装顶部</span><span>经封装底部</span></div>
        <div><strong>散热器</strong><strong>电路板</strong></div>
        <span>↓ 最终与周围空气交换热量 ↓</span>
      </div>
      <figcaption>先画出设备实际存在的热路径，再检查热源、接触热阻和材料填到了相应位置。各路径承担的热量取决于工况。</figcaption>
    </figure>
  )

  if (visual === 'mesh') return (
    <div className="icepak-topic-visual">
      <div className="icepak-view-switch icepak-mesh-switch" role="group" aria-label="网格示意对照">
        <button type="button" aria-pressed={meshPreset === 'coarse'} onClick={() => setMeshPreset('coarse')}>粗网格示意</button>
        <button type="button" aria-pressed={meshPreset === 'normal'} onClick={() => setMeshPreset('normal')}>加密网格示意</button>
      </div>
      <IcepakCaseDiagram view="mesh" values={{ ...cabinetObjects, meshPreset }} showFan
        caption="切换查看板间通道里的网格粗细。示意线条不代表实际单元数，也不能用来判定网格无关性。" />
    </div>
  )

  const view = visual === 'cabinet' ? 'model' : visual
  const captions = {
    model: '案例机箱 X–Z 示意。左侧风扇送风，右侧格栅排风，绝热块占去一部分流道空间。',
    temperature: '温度颜色用于练习读图。跨工况比较时，请对同一对象使用一致的色标范围。',
    velocity: '箭头只表示读图方法。实机要查看切面所在位置，并确认显示比例与速度单位。',
  }
  return <div className="icepak-topic-visual">
    <IcepakCaseDiagram view={view} showFan values={cabinetObjects} caption={captions[view]} />
  </div>
}
