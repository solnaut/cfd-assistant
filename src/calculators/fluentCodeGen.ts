export interface FluentJournalConfig {
  inputType: 'case' | 'mesh'
  inputPath: string
  outputStem: string
  cores: number
  iterations: number
  autosaveEvery: number
  meshScale?: number
  energy: 'keep' | 'on' | 'off'
  turbulence: 'keep' | 'laminar' | 'ke-standard' | 'kw-sst'
  setupJournal?: string
}

function requireNumber(value: number, name: string, minimum = -Infinity) {
  if (!Number.isFinite(value) || value < minimum) throw new Error(name + '超出允许范围或不是有限数值。')
  return value
}

function requirePositive(value: number, name: string) {
  if (!Number.isFinite(value) || value <= 0) throw new Error(name + '必须是有限正数。')
  return value
}

function requireInteger(value: number, name: string, minimum: number) {
  requireNumber(value, name, minimum)
  if (!Number.isSafeInteger(value)) throw new Error(name + '必须为整数。')
}

function journalPath(value: string, name: string) {
  const path = value.trim().replaceAll('\\', '/')
  if (!path || /["\p{Cc}\p{Zl}\p{Zp}]/u.test(path) || path.endsWith('/')) {
    throw new Error(name + '必须是单行文件路径，不含双引号。')
  }
  return path
}

export function generateFluentJournal(config: FluentJournalConfig) {
  const { inputType, cores, iterations, autosaveEvery, energy, turbulence } = config
  if (inputType !== 'case' && inputType !== 'mesh') throw new Error('输入类型必须是 case 或 mesh。')
  requireInteger(cores, 'MPI 核数', 1)
  requireInteger(iterations, '迭代步数', 1)
  requireInteger(autosaveEvery, '自动保存间隔', 0)
  const scale = requirePositive(config.meshScale ?? 1, '网格尺寸比例')
  const input = journalPath(config.inputPath, '输入文件')
  const extension = inputType === 'case' ? /\.cas(?:\.h5|\.gz)?$/i : /\.msh(?:\.h5|\.gz)?$/i
  if (!extension.test(input)) throw new Error('输入文件扩展名与所选类型不符。')
  const output = journalPath(config.outputStem, '输出文件名').replace(/\.(?:cas|dat)(?:\.h5|\.gz)?$/i, '')
  if (!output || !output.split('/').at(-1)) throw new Error('请输入有效的输出文件名。')
  if (inputType === 'case' && input.split('/').at(-1)?.replace(extension, '').toLowerCase() === output.split('/').at(-1)?.toLowerCase()) {
    throw new Error('请使用与输入 case 不同的输出文件名。')
  }
  const extraSetup = config.setupJournal?.trim() ? journalPath(config.setupJournal, '工况设置 Journal') : ''
  if (extraSetup && !/\.jou$/i.test(extraSetup)) throw new Error('工况设置文件应为 .jou。')
  if (!['keep', 'on', 'off'].includes(energy) || !['keep', 'laminar', 'ke-standard', 'kw-sst'].includes(turbulence)) {
    throw new Error('请选择有效的能量和湍流设置。')
  }
  const readyToSolve = inputType === 'case' || Boolean(extraSetup)
  // Fluent asks a case-dependent number of energy sub-option questions. Empty
  // replies accept their current defaults before the next command is read.
  const energyCommand = energy === 'on' ? '/define/models/energy yes' + '\n'.repeat(10) : '/define/models/energy no'
  const setup = [
    '/file/read-case "' + input + '"',
    ...(scale === 1 ? [] : ['/mesh/scale ' + [scale, scale, scale].join(' ')]),
    '/mesh/check',
    ...(turbulence === 'keep' ? [] : ['/define/models/viscous/' + turbulence + '? yes']),
    ...(energy === 'keep' ? [] : [
      '; Keep the current defaults for energy sub-options.',
      energyCommand,
    ]),
    ...(extraSetup ? ['/file/read-journal "' + extraSetup + '"'] : []),
  ]
  const solve = [
    '/file/cff-files? yes',
    '/solve/initialize/hyb-initialization',
    ...(autosaveEvery ? ['/file/auto-save/root-name "' + output + '_autosave"'] : []),
    '/file/auto-save/data-frequency ' + autosaveEvery,
    '/solve/iterate ' + iterations,
    '/file/write-case-data "' + output + '.cas.h5"',
  ]
  const journal = [
    '; Fluent 2024 R2 | 3D double precision | steady run',
    '; Use a fresh run directory. Review mesh check, boundary conditions and material settings.',
    '; Mesh scaling, when provided, multiplies the coordinates in each of the three directions.',
    ...setup,
    '',
    ...(readyToSolve ? ['; Fresh initialization, checkpoints and paired CFF output', ...solve]
      : ['; Volume mesh: supply and verify a case setup journal before enabling the solve block.',
        ...solve.map(line => '; ' + line)]),
    '/exit yes',
    '',
  ].join('\n')
  return {
    journal, launchCommand: 'fluent 3ddp -g -t' + cores + ' -i run.jou',
    outputFiles: readyToSolve ? [output + '.cas.h5', output + '.dat.h5'] : [],
    notes: [
      '适用于 3D 双精度稳态新算例。使用独立运行目录，先逐条核对网格检查与模型设置。',
      ...(energy === 'keep' ? [] : ['开启能量方程时保留当前子选项的默认回复，请核对压力功、耗散和入口扩散设置。']),
      readyToSolve ? '确认 case 或附加 Journal 已配置材料、边界、求解设置与监测。该流程执行新初始化。'
        : '裸网格缺少经确认的材料与边界条件。当前仅执行网格和模型预检，提供工况设置 Journal 后才启用求解段。',
    ],
  }
}

export type NamedExpressionPreset = 'pipe-velocity' | 'sinusoidal-inlet' | 'ramped-heat-flux' | 'linear-viscosity' | 'linear-density'

export interface NamedExpressionParams {
  averageVelocity?: number
  radius?: number
  centerY?: number
  centerZ?: number
  baseVelocity?: number
  amplitude?: number
  period?: number
  heatFlux?: number
  startTime?: number
  duration?: number
  refTemperature?: number
  refValue?: number
  slope?: number
  minTemperature?: number
  maxTemperature?: number
}

export function generateNamedExpression(preset: NamedExpressionPreset, p: NamedExpressionParams = {}) {
  switch (preset) {
    case 'pipe-velocity': {
      const u = requireNumber(p.averageVelocity ?? 1, '平均速度', 0)
      const radius = requirePositive(p.radius ?? 0.025, '管半径')
      const y = requireNumber(p.centerY ?? 0, '圆心 Y')
      const z = requireNumber(p.centerZ ?? 0, '圆心 Z')
      return {
        name: 'laminar_pipe_velocity',
        expression: '2 * ' + u + ' [m/s] * max(0, 1 - (((Position.y - (' + y + ' [m])) / ' + radius + ' [m])^2 + ((Position.z - (' + z + ' [m])) / ' + radius + ' [m])^2))',
        notes: ['适用于沿 X 轴的 3D 充分发展层流圆管入口。圆心按全局坐标填写，输出为速度幅值。'],
      }
    }
    case 'sinusoidal-inlet': {
      const base = requireNumber(p.baseVelocity ?? 1, '平均速度', 0)
      const amplitude = requireNumber(p.amplitude ?? 0.2, '振幅', 0)
      const period = requirePositive(p.period ?? 2, '周期')
      if (amplitude > base) throw new Error('速度幅值应保持非负，振幅不能超过平均速度。')
      return {
        name: 'sinusoidal_inlet',
        expression: base + ' [m/s] + ' + amplitude + ' [m/s] * sin(2 * PI * Time / (' + period + ' [s]))',
        notes: ['用于瞬态入口速度幅值。按周期选择时间步并核对 Profile Update Interval。'],
      }
    }
    case 'ramped-heat-flux': {
      const flux = requireNumber(p.heatFlux ?? 1000, '目标热通量')
      const start = requireNumber(p.startTime ?? 0, '启动时间', 0)
      const duration = requirePositive(p.duration ?? 5, '爬坡时长')
      return {
        name: 'ramped_wall_heat_flux',
        expression: '(' + flux + ' [W m^-2]) * min(1, max(0, (Time - ' + start + ' [s]) / (' + duration + ' [s])))',
        notes: ['用于瞬态壁面热通量。达到目标值后保持恒定，请按挂接面的 Fluent 热流符号约定核对方向。'],
      }
    }
    case 'linear-viscosity':
    case 'linear-density': {
      const viscosity = preset === 'linear-viscosity'
      const unit = viscosity ? 'Pa s' : 'kg m^-3'
      const refTemp = requirePositive(p.refTemperature ?? 300, '参考温度')
      const refValue = requirePositive(p.refValue ?? (viscosity ? 1.85e-5 : 1.177), '参考物性')
      const slope = requireNumber(p.slope ?? (viscosity ? 4.7e-8 : -0.0039), '物性斜率')
      const low = requirePositive(p.minTemperature ?? 280, '温区下限')
      const high = requirePositive(p.maxTemperature ?? 330, '温区上限')
      if (high <= low) throw new Error('温区上限须大于下限。')
      if (Math.min(refValue + slope * (low - refTemp), refValue + slope * (high - refTemp)) <= 0) {
        throw new Error('线性关系在给定温区内产生非正物性。')
      }
      return {
        name: viscosity ? 'temperature_linear_viscosity' : 'temperature_linear_density',
        expression: refValue + ' [' + unit + '] + (' + slope + ' [' + unit + ' K^-1]) * (min(' + high + ' [K], max(' + low + ' [K], StaticTemperature)) - ' + refTemp + ' [K])',
        notes: ['请按实际材料核对参考值与斜率；温度超出指定区间后使用相邻边界值。'],
      }
    }
  }
}

export type FluentUdfTemplate = 'parabolic-profile' | 'power-law-profile' | 'time-ramp-profile'
  | 'polynomial-property' | 'piecewise-property' | 'volumetric-heat-source' | 'porous-momentum-sink'

export interface FluentUdfParams {
  name?: string
  radius?: number
  centerY?: number
  centerZ?: number
  averageVelocity?: number
  peakVelocity?: number
  exponentN?: number
  startValue?: number
  endValue?: number
  startTime?: number
  duration?: number
  minTemperature?: number
  maxTemperature?: number
  coefficients?: readonly number[]
  points?: readonly (readonly [number, number])[]
  heatSource?: number
  viscousResistance?: number
  inertialResistance?: number
  momentumComponent?: 'x' | 'y' | 'z'
}

function cNumber(value: number) {
  const result = String(requireNumber(value, 'UDF 参数'))
  return /[.e]/i.test(result) ? result : result + '.0'
}

export function generateFluentUdf(template: FluentUdfTemplate, p: FluentUdfParams = {}) {
  const name = p.name ?? template.replaceAll('-', '_')
  if (!/^[A-Za-z][A-Za-z0-9_]{0,62}$/.test(name) ||
    /^(?:auto|break|case|char|const|continue|default|do|double|else|enum|extern|float|for|goto|if|inline|int|long|register|restrict|return|short|signed|sizeof|static|struct|switch|typedef|union|unsigned|void|volatile|while|main|sqrt|fabs|pow|MAX|MIN|real|cell_t|face_t|Thread)$/.test(name)) {
    throw new Error('函数名须以英文字母开头，最多 63 个字母、数字或下划线，并避开 C 和 Fluent 保留名称。')
  }
  let body: string
  let hook: string
  switch (template) {
    case 'parabolic-profile':
    case 'power-law-profile': {
      const radius = cNumber(requirePositive(p.radius ?? 0.025, '管半径'))
      const y = cNumber(p.centerY ?? 0)
      const z = cNumber(p.centerZ ?? 0)
      const velocity = template === 'parabolic-profile'
        ? '2.0 * ' + cNumber(requireNumber(p.averageVelocity ?? 1, '平均速度', 0)) + ' * MAX(0.0, 1.0 - r_ratio * r_ratio)'
        : cNumber(requireNumber(p.peakVelocity ?? 1.2, '中心线速度', 0)) + ' * pow(MAX(0.0, 1.0 - r_ratio), 1.0 / ' + cNumber(requirePositive(p.exponentN ?? 7, '幂律指数 n')) + ')'
      body = [
        '/* Pipe axis: X; enter the radial center in global SI coordinates. */',
        'DEFINE_PROFILE(' + name + ', thread, index)',
        '{',
        '    face_t f;',
        '    real xyz[ND_ND];',
        '    begin_f_loop(f, thread)',
        '    {',
        '        real dy, r_ratio;',
        '        F_CENTROID(xyz, f, thread);',
        '        dy = xyz[1] - (' + y + ');',
        '#if RP_3D',
        '        {',
        '            real dz = xyz[2] - (' + z + ');',
        '            r_ratio = sqrt(dy * dy + dz * dz) / ' + radius + ';',
        '        }',
        '#else',
        '        r_ratio = fabs(dy) / ' + radius + ';',
        '#endif',
        '        F_PROFILE(f, thread, index) = ' + velocity + ';',
        '    }',
        '    end_f_loop(f, thread)',
        '}',
      ].join('\n')
      hook = template === 'parabolic-profile'
        ? '挂接轴向速度或速度幅值。使用层流圆管剖面，2D 截面需核对轴对称假设。'
        : '挂接轴向速度或速度幅值。幂律使用中心线速度与经验指数 n，先核对实测速度剖面。'
      break
    }
    case 'time-ramp-profile': {
      const start = cNumber(requireNumber(p.startTime ?? 0, '启动时间', 0))
      const duration = cNumber(requirePositive(p.duration ?? 5, '爬坡时长'))
      const from = cNumber(p.startValue ?? 0)
      const to = cNumber(p.endValue ?? 1)
      body = [
        '/* Time ramp between two values in the chosen boundary field units (SI). */',
        'DEFINE_PROFILE(' + name + ', thread, index)',
        '{', '    face_t f;',
        '    real fraction = MIN(1.0, MAX(0.0, (CURRENT_TIME - ' + start + ') / ' + duration + '));',
        '    begin_f_loop(f, thread)',
        '    {',
        '        F_PROFILE(f, thread, index) = (' + from + ') * (1.0 - fraction) + (' + to + ') * fraction;',
        '    }',
        '    end_f_loop(f, thread)', '}',
      ].join('\n')
      hook = '挂接到指定边界变量，起点和终点应填写该变量的 SI 值，并在瞬态下检查时间。'
      break
    }
    case 'polynomial-property': {
      const coefs = p.coefficients ?? [8e-7, 5.7e-8]
      if (!coefs.length || coefs.length > 5) throw new Error('请输入 1 至 5 个按 T [K] 升幂排列的系数。')
      const min = requirePositive(p.minTemperature ?? 280, '温区下限')
      const max = requirePositive(p.maxTemperature ?? 330, '温区上限')
      if (max <= min) throw new Error('温区上限须大于下限。')
      const literals = coefs.map(cNumber)
      body = [
        '/* Property in SI units, using absolute temperature [K]. */',
        'DEFINE_PROPERTY(' + name + ', cell, thread)',
        '{',
        '    const real coeff[] = { ' + literals.join(', ') + ' };',
        '    const real temperature = MIN(' + cNumber(max) + ', MAX(' + cNumber(min) + ', C_T(cell, thread)));',
        '    real result = coeff[' + (literals.length - 1) + '];',
        '    int i;',
        '    for (i = ' + (literals.length - 2) + '; i >= 0; --i)',
        '        result = result * temperature + coeff[i];',
        '    return result;',
        '}',
      ].join('\n')
      hook = '挂接 Materials 中正确的属性，核对能量方程、K 基底、系数顺序及整个温区的物性。'
      break
    }
    case 'piecewise-property': {
      const points = p.points ?? [[280, 1.75e-5], [300, 1.85e-5], [330, 2e-5]]
      if (points.length < 2 || points.length > 200 || points.some(([t, y], i) =>
        !Number.isFinite(t) || t <= 0 || !Number.isFinite(y) || (i > 0 && t <= points[i - 1][0]))) {
        throw new Error('需要 2 至 200 个温度严格递增的有效物性点，温度单位为 K。')
      }
      body = [
        '/* Piecewise linear; temperatures outside the table use the nearest endpoint. */',
        'DEFINE_PROPERTY(' + name + ', cell, thread)',
        '{',
        '    const real temperatures[] = { ' + points.map(([t]) => cNumber(t)).join(', ') + ' };',
        '    const real values[] = { ' + points.map(([, y]) => cNumber(y)).join(', ') + ' };',
        '    const real t = C_T(cell, thread);',
        '    int i;',
        '    if (t <= temperatures[0]) return values[0];',
        '    for (i = 1; i < ' + points.length + '; ++i)',
        '    {',
        '        if (t <= temperatures[i])',
        '            return values[i - 1] + (values[i] - values[i - 1])',
        '                * (t - temperatures[i - 1]) / (temperatures[i] - temperatures[i - 1]);',
        '    }',
        '    return values[' + (points.length - 1) + '];',
        '}',
      ].join('\n')
      hook = '挂接 Materials 中正确的属性，检查输入是递增的绝对温度与对应 SI 值。'
      break
    }
    case 'volumetric-heat-source':
      body = [
        '/* Constant volumetric energy source [W/m^3]; positive adds heat. */',
        'DEFINE_SOURCE(' + name + ', cell, thread, dS, eqn)',
        '{', '    (void)cell;', '    (void)thread;', '    dS[eqn] = 0.0;',
        '    return ' + cNumber(p.heatSource ?? 100000) + ';', '}',
      ].join('\n')
      hook = '挂接指定单元区的 Energy Source。以源项乘以实际区域体积，核对总功率。'
      break
    case 'porous-momentum-sink': {
      const viscous = cNumber(requireNumber(p.viscousResistance ?? 1e7, '黏性阻力', 0))
      const inertial = cNumber(requireNumber(p.inertialResistance ?? 100, '惯性阻力', 0))
      const component = p.momentumComponent ?? 'x'
      if (!['x', 'y', 'z'].includes(component)) throw new Error('动量分量须为 X、Y 或 Z。')
      const componentSymbol = { x: 'u', y: 'v', z: 'w' }[component]
      body = [
        '/* Isotropic Darcy-Forchheimer: one Cartesian momentum component [N/m^3]. */',
        'DEFINE_SOURCE(' + name + ', cell, thread, dS, eqn)',
        '{',
        '    const real u = C_U(cell, thread), v = C_V(cell, thread);',
        '#if RP_3D',
        '    const real w = C_W(cell, thread);',
        '#else',
        '    const real w = 0.0;',
        '#endif',
        '    const real ui = ' + componentSymbol + ';',
        '    const real speed = sqrt(u * u + v * v + w * w);',
        '    const real viscous = C_MU_L(cell, thread) * ' + viscous + ';',
        '    const real inertial = 0.5 * C_R(cell, thread) * ' + inertial + ';',
        '    dS[eqn] = -viscous - inertial * (speed > 0.0 ? speed + ui * ui / speed : 0.0);',
        '    return -(viscous + inertial * speed) * ui;',
        '}',
      ].join('\n')
      hook = '只挂接所选 ' + component.toUpperCase() + ' 动量分量；对其他分量分别生成并使用唯一函数名。避免与内置多孔阻力叠加。'
      break
    }
  }
  const code = '#include "udf.h"\n#include <math.h>\n\n' + body + '\n'
  return { code, checklist: ['使用目标 Fluent 版本和同一维度、精度编译并加载 libudf。', hook,
    '在独立小算例检查挂接、量纲、符号与边界值，再应用到生产算例。'] }
}
