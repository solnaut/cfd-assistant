import { Link } from 'react-router-dom'
import cover from '../components/flow-field-cover.webp'
import { FluentLauncher } from '../fluentMock/components/FluentLauncher'
import './homeCover.css'

const workspaces = [
  { title: '热流体工程图解', label: '原理基座', step: '00', to: '/knowledge', description: '从流体力学、工程热力学、传热学与制冷原理理解方程和设备。' },
  { title: 'SpaceClaim', suffix: '几何工作台', label: '几何前处理', step: '01', to: '/spaceclaim-guide', description: '检查三通阀组几何，修复缺陷并准备流体域、共享拓扑和命名选择。' },
  { title: 'Ansys Meshing', suffix: '网格工作台', label: '通用网格', step: '02', to: '/ansys-meshing', description: '接续阀组几何，练习网格方法、局部尺寸、边界层膨胀与质量诊断。' },
  { title: 'Fluent Meshing', suffix: '网格工作台', label: 'Fluent 网格', step: '03', to: '/fluent-meshing', description: '练习水密与容错工作流，设置局部尺寸、边界层与 Poly-Hexcore 体网格。' },
  { title: 'Fluent Solution', suffix: '求解工作台', label: 'CFD 求解', step: '04', to: '/fluent-guide', description: '练习物理模型、边界条件、求解监控与后处理，随操作查看控件说明。' },
  { title: 'Icepak', suffix: '电子散热工作台', label: '电子散热', step: '05', to: '/icepak-guide', description: '练习设置机箱、发热板组、散热器与风扇，再检查网格与散热结果。' },
  { title: 'COMSOL', suffix: '多物理场工作台', label: '多物理场', step: '06', to: '/comsol-guide', description: '以铜母排焦耳热为例，练习电热耦合、网格统计、求解器与参数扫描。' },
  { title: 'STAR-CCM+', suffix: '仿真工作台', label: '工业一体 CFD', step: '07', to: '/starccm-guide', description: '以电池液冷板共轭传热为例，练习仿真树、自动化网格、连续体与停止判据。' },
  { title: 'CFD-Post', suffix: '后处理工作台', label: 'Ansys 后处理', step: '08', to: '/cfd-post', description: '接续三通阀组结果，练习切片流线、CEL 表达式、函数计算与双工况作差。' },
  { title: 'Tecplot 360', suffix: '后处理工作台', label: '科研绘图', step: '09', to: '/tecplot-guide', description: '练习分区图层、科研色带、派生方程、多帧排版、数值积分与 600 DPI 导出。' },
  { title: 'MATLAB & Simulink', suffix: '建模工作台', label: '脚本与系统仿真', step: '10', to: '/matlab-guide', description: '对照脚本与框图，练习热管理设计、风冷液冷、电池与电驱散热、热泵和温度控制。' },
]

const tools = [
  { title: 'CFD 工程工具箱', to: '/cfd-toolkit', description: '物性插值与 Fluent 拟合、残差/网格本地诊断、.jou/UDF 生成与核查单导出。' },
  { title: '参数计算', to: '/calculators', description: 'y+、多孔介质、风扇工作点、等熵流、GCI 与无量纲数等 31 项工程计算。' },
  { title: '工程单位换算', to: '/unit-converter', description: '核对物性、几何和边界输入的单位。' },
  { title: 'CFD 公式库', to: '/formulas', description: '查定义、适用条件和 LaTeX 源码。' },
  { title: 'CFD 实战向导', to: '/cfd-practice', description: '按工况选模型、按症状排错，并一键导出仿真核查单。' },
  { title: '热工交互实验室', to: '/thermal-lab', description: '调参数，观察循环与换热性能如何变化。' },
]

function HomePage() {
  return (
    <div className="page home-page">
      <section className="cover">
        <div className="cover-copy">
          <p className="cover-kicker">CFD ASSISTANT</p>
          <h1>从流动与传热，到 Fluent 实操</h1>
          <p>打通几何前处理、网格划分、多求解器仿真、后处理出图与零 API 工程工具箱全流程，覆盖十个学习工作台与 31 项实用计算器。</p>
          <div className="cover-actions">
            <Link to="/fluent-guide">进入求解工作台 <span aria-hidden="true">↗</span></Link>
            <Link to="/cfd-toolkit">打开 CFD 工程工具箱 <span aria-hidden="true">↗</span></Link>
            <Link to="/knowledge">阅读热流体工程图解 <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
        <figure className="cover-figure">
          <img src={cover} alt="均匀来流绕圆柱的流线，圆柱两侧流线汇集，速度升高" width="1380" height="1000" fetchPriority="high" />
          <figcaption>圆柱绕流 · 理想势流示意</figcaption>
        </figure>
      </section>

      <section className="cover-workspaces" aria-label="学习工作台">
        {workspaces.map(({ title, suffix, label, step, to, description }) => (
          <Link key={to} className="cover-workspace" to={to}>
            <span className="cover-workspace-meta">
              <span className="cover-workspace-step">{step}</span>
              <span className="cover-workspace-type">{label}</span>
            </span>
            <h2>{title}{suffix && <> <span>{suffix}</span></>}</h2>
            <p>{description}</p>
            <span className="cover-workspace-arrow" aria-hidden="true">↗</span>
          </Link>
        ))}
      </section>

      <div className="cover-resources">
        <section className="cover-toolbox" aria-labelledby="cover-toolbox-title">
          <h2 id="cover-toolbox-title">工程工具</h2>
          {tools.map(({ title, to, description }) => (
            <Link key={to} to={to} className="cover-tool">
              <div><strong>{title}</strong><small>{description}</small></div>
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </section>
        <FluentLauncher />
      </div>
    </div>
  )
}

export default HomePage
