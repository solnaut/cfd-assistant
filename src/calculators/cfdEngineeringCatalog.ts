import type { CalculatorDefinition, CalculatorInputDefinition, CalculatorOutputDefinition } from '../models/calculator'

function input(id: string, label: string, defaultValue: number, unitCategory?: CalculatorInputDefinition['unitCategory'], defaultUnit?: string): CalculatorInputDefinition {
  return { id, label, defaultValue, unitCategory, defaultUnit, quantity: id, required: true }
}

function output(id: string, label: string, unitCategory?: CalculatorOutputDefinition['unitCategory'], defaultUnit?: string): CalculatorOutputDefinition {
  return { id, label, quantity: id, unitCategory, defaultUnit }
}

const inletInputs = [
  input('speed', '入口平均速度', 10, 'velocity', 'm/s'),
  input('intensity', '湍流强度 (%)', 5),
  input('density', '流体密度', 1.225, 'density', 'kg/m^3'),
  input('viscosity', '动力黏度', 1.7894e-5, 'dynamicViscosity', 'Pa*s'),
]


const velocity = (id: string, label: string, value: number) => input(id, label, value, 'velocity', 'm/s')
const pressure = (id: string, label: string, value: number) => input(id, label, value, 'pressure', 'Pa')
const length = (value: number) => input('L', '特征长度 L', value, 'length', 'm')
const density = (value: number) => input('rho', '密度 ρ', value, 'density', 'kg/m^3')
const flowOutput = (id: string, label: string, unit: string) => output(id, label, 'volumeFlowRate', unit)

function variable(symbol: string, name: string, unit: string, description = name) {
  return { symbol, displaySymbol: symbol, name, unit, description }
}

function select(id: string, label: string, options: [string, string][]): CalculatorInputDefinition {
  return { id, label, quantity: id, kind: 'select', required: true, defaultValue: options[0][0],
    options: options.map(([value, text]) => ({ id: value, label: text })) }
}

function engineeringCalculator(
  id: NonNullable<CalculatorDefinition['implementationId']>,
  details: Omit<CalculatorDefinition, 'id' | 'implementationId' | 'availability' | 'resultPreview'>,
): CalculatorDefinition {
  return { id, implementationId: id, availability: 'available', ...details,
    resultPreview: details.outputs.slice(0, 3).map(({ label }) => label) }
}

const fluentGuide = (title: string, page: string) => ({
  label: 'Fluent 2024 R2', title, organization: 'Ansys',
  url: 'https://ansyshelp.ansys.com/public/Views/Secured/corp/v242/en/' + page, accessedAt: '2026-12-04',
})

export const cfdEngineeringCatalog: CalculatorDefinition[] = [
  {
    id: 'inlet-turbulence', implementationId: 'inlet-turbulence', categoryId: 'flow-piping', availability: 'available',
    name: 'Fluent 入口湍流参数换算', shortName: '入口湍流参数',
    summary: '通过湍流强度与水力直径或湍流黏度比计算 k、ε、ω 与长度尺度。',
    inputs: [...inletInputs, input('diameter', '水力直径', 0.1, 'length', 'm'), input('viscosity-ratio', '湍流黏度比 μt/μ', 10)],
    outputs: [output('k', '湍动能 k (m²/s²)'), output('epsilon', '耗散率 ε (m²/s³)'), output('omega', '比耗散率 ω (1/s)'), output('length', '湍流长度尺度 ℓ', 'length', 'm'), output('viscosityRatio', '湍流黏度比 μt/μ')],
    resultPreview: ['k、ε、ω', '湍流长度尺度', '湍流黏度比'],
    commonFormulaIds: ['turbulence-k', 'turbulence-epsilon'],
    variables: [variable('U', '入口速度', 'm/s'), variable('I', '湍流强度', '%'), variable('k', '湍动能', 'm²/s²'), variable('ω', '比耗散率', '1/s')],
    modes: [
      { id: 'diameter', label: '强度 + 水力直径', description: '用水力直径估算入口长度尺度，适用于管路教学。', inputIds: [...inletInputs.map(({ id }) => id), 'diameter'], formulaIds: ['turbulence-length'] },
      { id: 'ratio', label: '强度 + 黏度比', description: '用已知湍流黏度比和流体物性换算耗散量。', inputIds: [...inletInputs.map(({ id }) => id), 'viscosity-ratio'], formulaIds: ['turbulence-viscosity-ratio'] },
    ],
    formulas: [
      { id: 'turbulence-k', title: '由强度估算湍动能', plainText: 'k = 1.5 (U I/100)^2', latex: String.raw`k = \frac32 (U I/100)^2` },
      { id: 'turbulence-epsilon', title: '耗散率与比耗散率', plainText: 'epsilon = Cmu k omega; Cmu = 0.09', latex: String.raw`\varepsilon = C_\mu k \omega,\quad C_\mu=0.09` },
      { id: 'turbulence-length', title: '水力直径法', plainText: 'ell = 0.07 Dh; omega = sqrt(k)/(Cmu^0.25 ell)', latex: String.raw`\ell=0.07D_h,\quad \omega=\frac{\sqrt{k}}{C_\mu^{1/4}\ell}` },
      { id: 'turbulence-viscosity-ratio', title: '黏度比法', plainText: 'omega = rho k / (mu (mut/mu))', latex: String.raw`\omega=\frac{\rho k}{\mu(\mu_t/\mu)}` },
    ],
    scope: ['采用 Fluent 入口湍流估算关系及 Cμ = 0.09。水力直径法的 ℓ = 0.07Dh 用作典型内部流动入口的经验估算。'],
    notes: ['湍流强度以百分数输入。k–ε 与 k–ω 模型分别使用对应的耗散参数。', '可用实测值或已验证的入口剖面时，应按实际工况核对估算结果。'],
    sources: [{ label: 'Fluent 2024 R2', title: 'Determining Turbulence Parameters', organization: 'Ansys', url: 'https://ansyshelp.ansys.com/public/Views/Secured/corp/v242/en/flu_ug/flu_ug_bcs_sec_bound_cond.html#flu_ug_ke_params', accessedAt: '2026-11-22' }],
  },
  {
    id: 'grid-convergence-gci', implementationId: 'grid-convergence-gci', categoryId: 'near-wall-mesh', availability: 'available',
    name: '三网格收敛指数 GCI', shortName: '网格收敛 GCI',
    summary: '评估网格无关性时，用三套网格的单元数与同一监测值估算 Richardson 外推、表观阶与离散误差。',
    inputs: [
      { id: 'dimension', label: '空间维度', quantity: 'dimension', kind: 'select', options: [{ id: '2', label: '2D' }, { id: '3', label: '3D' }], defaultValue: '3', required: true },
      ...(['细', '中', '粗'] as const).flatMap((name, index) => [
        { ...input(`n${index + 1}`, `${name}网格单元数`, [1728000, 512000, 216000][index]), integer: true, min: 1 },
        input(`phi${index + 1}`, `${name}网格监测值`, [100.25, 100.5625, 101][index]),
      ]),
    ],
    outputs: [
      output('order', '表观收敛阶 p'), output('extrapolation', 'Richardson 外推值'), output('gciFine', '细/中网格 GCI (%)'),
      output('gciMedium', '中/粗网格 GCI (%)'), output('rangeRatio', '渐近区间比值'),
    ],
    resultPreview: ['表观收敛阶', '外推值', '细网格 GCI'],
    variables: [variable('N', '网格单元数', '1'), variable('p', '表观收敛阶', '1'), variable('ϕ', '网格监测值', '监测量单位')],
    formulas: [
      { title: '代表性网格尺度与外推', plainText: 'h proportional to N^(-1/d); phi_ext = phi1 - (phi2-phi1)/(r21^p-1)', latex: String.raw`h\propto N^{-1/d},\quad \phi_{\rm ext}=\phi_1-\frac{\phi_2-\phi_1}{r_{21}^p-1}` },
      { title: '细网格 GCI 与渐近区间比值', plainText: 'GCI21 = 1.25 |(phi2-phi1)/phi1|/(r21^p-1); ratio = GCI32/(r21^p GCI21)', latex: String.raw`\mathrm{GCI}_{21}=\frac{1.25\left|(\phi_2-\phi_1)/\phi_1\right|}{r_{21}^p-1},\quad R=\frac{\mathrm{GCI}_{32}}{r_{21}^p\mathrm{GCI}_{21}}` },
    ],
    scope: ['适用于同几何、同设置、系统性细化的三组网格，支持不等细化比及单调收敛趋势。'],
    notes: ['渐近区间比值接近 1 提供一致性线索。仍需检查细化比、迭代误差和多个关键监测量。', '振荡、差异近零或无正表观阶时，先检查输入并增加网格级别。GCI 估算的是空间离散不确定性。'],
    sources: [{ label: 'NASA Glenn', title: 'Examining Spatial (Grid) Convergence', organization: 'NASA Glenn Research Center', url: 'https://www.grc.nasa.gov/www/wind/valid/tutorial/spatconv.html', accessedAt: '2026-11-22' }],
  },
  engineeringCalculator('porous-media-coefficients', {
    categoryId: 'flow-piping', name: '多孔介质阻力系数拟合器 (1/α 与 C₂)', shortName: '多孔介质阻力',
    summary: '用三组实测压降换算 Fluent 黏性阻力、惯性阻力和渗透率。',
    inputs: [...[1, 2, 3].flatMap(n => [
      velocity('v' + n, '表观速度 v' + n, n / 2), pressure('dp' + n, '压降 Δp' + n, (10 * n + 8 * n ** 2) / 4),
    ]), { ...length(0.02), label: '多孔层厚度 L' }, density(1.2), input('mu', '动力黏度 μ', 1.8e-5, 'dynamicViscosity', 'Pa*s')],
    outputs: [output('viscousResistance', '黏性阻力 1/α (1/m²)'), output('inertialResistance', '惯性阻力 C₂ (1/m)'), output('permeability', '渗透率 α (m²)', 'area', 'm^2'), output('rSquared', '决定系数 R²')],
    formulas: [
      { title: "Darcy–Forchheimer 拟合", plainText: "Δp/L = A v + B v²; 1/α = A/μ; C₂ = 2B/ρ", latex: "\\frac{\\Delta p}{L}=Av+Bv^2,\\quad \\frac{1}{\\alpha}=\\frac A\\mu,\\quad C_2=\\frac{2B}{\\rho}" },
    ],
    variables: [variable('v', '表观速度', 'm/s'), variable('Δp', '实测压降', 'Pa'), variable('L', '试样厚度', 'm'), variable('μ', '动力黏度', 'Pa·s'), variable('ρ', '密度', 'kg/m³'), variable('α', '渗透率', 'm²'), variable('C₂', '惯性阻力', '1/m')],
    scope: ['沿单一测量方向、稳态、近似恒物性；速度按试样总截面积定义。'],
    notes: ['压降使用正值并扣除装置背景损失。负阻力拟合会被拒绝，R² 仅反映给定三点的拟合度。'],
    sources: [fluentGuide('Cell Zone Conditions: Porous Media', 'flu_ug/flu_ug_bcs_sec_cell_zones.html')],
  }),
  engineeringCalculator('fan-operating-point', {
    categoryId: 'flow-piping', name: '风扇 P–Q 工作点与系统阻力匹配', shortName: '风扇工作点',
    summary: '估计风扇曲线与管道阻力曲线的交点，并换算 Fluent Fan 面速度多项式。',
    inputs: [pressure('dpMax', '零流量静压升', 180), input('qMax', '自由送风量', 0.3, 'volumeFlowRate', 'm^3/s'),
      input('kSys', '系统阻力 kₛᵧₛ (Pa·s²/m⁶)', 2500), { ...input('midRatio', '半流量压升比', 0.75), required: false },
      input('area', '风扇有效面面积', 0.04, 'area', 'm^2')],
    outputs: [flowOutput('flow', '工作体积流量', 'm^3/s'), flowOutput('flowHourly', '小时体积流量', 'm^3/h'), output('pressure', '工作静压升', 'pressure', 'Pa'), output('airPower', '气动功率', 'power', 'W'), output('c0', 'Fluent c₀ (Pa)'), output('c1', 'Fluent c₁ (Pa·s/m)'), output('c2', 'Fluent c₂ (Pa·s²/m²)')],
    formulas: [
      { title: "风扇与系统曲线", plainText: "x = Q/Qmax; Δp_fan = Δpmax(1 + a x + b x²); Δp_sys = kSys Q²", latex: "x=\\frac{Q}{Q_{\\max}},\\quad \\Delta p_{\\rm fan}=\\Delta p_{\\max}(1+ax+bx^2),\\quad \\Delta p_{\\rm sys}=k_{\\rm sys}Q^2" },
      { title: "气动功率与 Fluent 压升多项式", plainText: "P_air = Q Δp; Δp = c₀ + c₁u + c₂u²; Q = A u", latex: "P_{\\rm air}=Q\\Delta p,\\quad \\Delta p=c_0+c_1u+c_2u^2,\\quad Q=Au" },
    ],
    variables: [variable('Q', '体积流量', 'm³/s'), variable('Δp', '静压升', 'Pa'), variable('A', '风扇有效面积', 'm²'), variable('u', '法向速度幅值', 'm/s')],
    scope: ['近似单调风扇曲线和纯二次系统阻力，适用于固定转速、密度近似不变的估算。'],
    notes: ['默认半流量压升比 0.75，给出 1 − x²。使用厂家曲线核对工作点及失速区。Fluent 系数基于面法向速度幅值，使用范围为 0 至 Qmax/A。'],
    sources: [fluentGuide('Boundary Conditions: Fan', 'flu_ug/flu_ug_bcs_sec_bound_cond.html'),
      { label: 'DOE', title: 'Improving Fan System Performance', organization: 'U.S. Department of Energy', url: 'https://www.energy.gov/sites/prod/files/2014/05/f16/fan_sourcebook.pdf#page=13', accessedAt: '2026-12-04' }],
  }),
  engineeringCalculator('thermal-cooling-flow', {
    categoryId: 'heat-transfer', name: '散热冷板/风冷需求流量与 Richardson 数校核', shortName: '冷却流量与 Ri',
    summary: '用稳态热平衡估计冷却流量，初筛浮力影响。',
    inputs: [input('Q', '热负荷', 1000, 'power', 'W'), input('dT', '允许流体温升', 5, 'temperatureDifference', 'K'),
      density(997), input('cp', '定压比热', 4180, 'specificHeat', 'J/(kg*K)'), length(0.1),
      velocity('u', '参考流速', 0.2), input('beta', '体膨胀系数 β (1/K)', 2.57e-4), input('g', '重力加速度 g (m/s²)', 9.81)],
    outputs: [output('massFlow', '所需质量流量', 'massFlowRate', 'kg/s'), flowOutput('volumeFlow', '所需体积流量', 'm^3/s'), flowOutput('volumeHourly', '小时体积流量', 'm^3/h'), flowOutput('volumeLitres', '每分钟体积流量', 'L/min'), flowOutput('volumeCfm', '英制体积流量', 'CFM'), output('resistance', '流体温升等效热阻', 'thermalResistance', 'K/W'), output('richardson', 'Richardson 数')],
    formulas: [
      { title: "稳态能量平衡", plainText: "ṁ = Q/(cp ΔT); V̇ = ṁ/ρ; Rth = ΔT/Q", latex: "\\dot m=\\frac{Q}{c_p\\Delta T},\\quad \\dot V=\\frac{\\dot m}{\\rho},\\quad R_{\\rm th}=\\frac{\\Delta T}{Q}" },
      { title: "Richardson 数", plainText: "Ri = g β ΔT L/u² = Gr/Re²", latex: "\\mathrm{Ri}=\\frac{g\\beta\\Delta T L}{u^2}=\\frac{\\mathrm{Gr}}{\\mathrm{Re}^2}" },
    ],
    variables: [variable('Q', '流体带走的热量率', 'W'), variable('ΔT', '特征温差', 'K'), variable('cₚ', '定压比热', 'J/(kg·K)'), variable('β', '体膨胀系数', '1/K'), variable('u', '参考流速', 'm/s')],
    scope: ['单相稳态、等效定物性、热量由该流体带走。'],
    notes: ['Ri 需采用驱动浮力的温差，页面共用流体温升作为初筛代理。0.1 和 10 是经验分界，须结合壁面温差、流向和重力方向复核。温升热阻只描述流体热容量输运。'],
    sources: [fluentGuide('Ansys CFX Modeling Guide: Buoyancy', 'cfx_mod/i1298650.html')],
  }),
  engineeringCalculator('compressible-isentropic-flow', {
    categoryId: 'flow-piping', name: '可压缩等熵流与总静压/总静温换算', shortName: '可压缩等熵流',
    summary: '由总温、总压和马赫数求取当地静态量与临界压力比。',
    inputs: [input('gamma', '比热比 γ', 1.4), input('R', '气体常数 R', 287.05, 'specificHeat', 'J/(kg*K)'),
      input('T0', '总温 T₀', 300, 'temperature', 'K'), pressure('P0', '绝对总压 P₀', 101325), input('M', '马赫数 M', 0.6)],
    outputs: [output('temperature', '静温', 'temperature', 'K'), output('pressure', '绝对静压', 'pressure', 'Pa'), output('density', '密度', 'density', 'kg/m^3'), output('soundSpeed', '当地声速', 'velocity', 'm/s'), output('velocity', '流速', 'velocity', 'm/s'), output('criticalPressureRatio', '临界压比 P*/P₀')],
    formulas: [
      { title: "等熵总静量关系", plainText: "T/T0 = 1/(1+(γ−1)M²/2); P/P0 = (T/T0)^(γ/(γ−1))", latex: "\\frac{T}{T_0}=\\left(1+\\frac{\\gamma-1}{2}M^2\\right)^{-1},\\quad \\frac{P}{P_0}=\\left(\\frac{T}{T_0}\\right)^{\\gamma/(\\gamma-1)}" },
      { title: "当地状态与临界压比", plainText: "ρ = P/(RT); a = sqrt(γRT); u = Ma; P*/P0 = (2/(γ+1))^(γ/(γ−1))", latex: "\\rho=\\frac{P}{RT},\\quad a=\\sqrt{\\gamma RT},\\quad u=Ma,\\quad \\frac{P^*}{P_0}=\\left(\\frac{2}{\\gamma+1}\\right)^{\\gamma/(\\gamma-1)}" },
    ],
    variables: [variable('M', '马赫数', '1'), variable('γ', '比热比', '1'), variable('T₀', '总温', 'K'), variable('P₀', '绝对总压', 'Pa'), variable('R', '气体常数', 'J/(kg·K)')],
    scope: ['量热完全理想气体，γ 和 R 恒定；等熵状态转换。'],
    notes: ['绝对压力与绝对温度参与计算。P*/P₀ 对应当地 M = 1；判断喷管阻塞需结合几何、背压与激波。'],
    sources: [{ label: 'NASA Glenn', title: 'Isentropic Flow Equations', organization: 'NASA', url: 'https://www.grc.nasa.gov/www/k-12/airplane/isentrop.html', accessedAt: '2026-12-04' }],
  }),
  engineeringCalculator('radiation-optical-thickness', {
    categoryId: 'heat-transfer', name: '热辐射光学厚度与模型选型辅助', shortName: '辐射光学厚度',
    summary: '由吸收、散射与光程初筛 Fluent 辐射模型。',
    inputs: [input('a', '吸收系数 a (1/m)', 2), input('sigmaS', '散射系数 σₛ (1/m)', 0.5), length(0.5)],
    outputs: [output('extinction', '消光系数 κ (1/m)'), output('opticalThickness', '光学厚度 τ'), output('albedo', '单次散射反照率 ω')],
    formulas: [
      { title: "消光与单次散射", plainText: "κ = a + σₛ; τ = κL; ω = σₛ/κ", latex: "\\kappa=a+\\sigma_s,\\quad \\tau=\\kappa L,\\quad \\omega=\\frac{\\sigma_s}{\\kappa}" },
    ],
    variables: [variable('a', '吸收系数', '1/m'), variable('σₛ', '散射系数', '1/m'), variable('L', '代表性光程', 'm'), variable('τ', '光学厚度', '1')],
    scope: ['适用于以代表性光程和均匀系数筛查的灰介质。'],
    notes: ['按局部光程、壁面性质、颗粒和波段重新核对。τ > 1、τ > 3 是 P1、Rosseland 的选型参考。消光为零时反照率无定义。'],
    sources: [fluentGuide('Choosing a Radiation Model', 'flu_th/flu_th_sec_rad_choosing.html')],
  }),
  engineeringCalculator('mesh-compute-resource', {
    categoryId: 'near-wall-mesh', name: '网格规模与计算资源/核数估算', shortName: '计算资源估算',
    summary: '按单元数、求解器和模型组给出 RAM、MPI 核数及单份结果文件的预算。',
    inputs: [input('cellsM', '网格规模 (百万单元)', 5),
      select('coupling', '求解器耦合', [['segregated', '分离式'], ['coupled', '耦合式']]),
      select('complexity', '模型复杂度', [['basic', '基础'], ['thermal-turbulent', '传热/湍流'], ['multiphase-radiation-species', '多相/辐射/组分']]),
      input('cellsPerCoreK', '目标每核单元数 (千)', 100)],
    outputs: [output('ramMin', '内存估算下限 (GB)'), output('ramMax', '内存估算上限 (GB)'), output('cores', '建议 MPI 核数'), output('diskMin', '单份 case + data 估算下限 (GB)'), output('diskMax', '单份 case + data 估算上限 (GB)')],
    formulas: [
      { title: "MPI 资源预算", plainText: "N_MPI = max(1, round(1000 N_M/n_k)); RAM = N_M × memory slope", latex: "N_{\\rm MPI}=\\max(1,\\operatorname{round}(1000N_M/n_k)),\\quad M_{\\rm RAM}=N_Mr_{\\rm RAM}" },
    ],
    variables: [variable('Nₘ', '百万单元数', '百万单元'), variable('nₖ', '目标每核单元数', '千单元/核'), variable('rRAM', '内存规划系数', 'GB/百万单元')],
    scope: ['TODO 工程规划区间约 1.5–4.5 GB/百万单元；系数是初始预算假设，待目标机器实测校准。'],
    notes: ['存储估算为一份压缩 HDF5 case + data，依字段、网格拓扑和压缩率变化。另按实际保留份数预留空间。用代表性算例测峰值内存及核数扩展性。'],
    sources: [],
  }),
]
