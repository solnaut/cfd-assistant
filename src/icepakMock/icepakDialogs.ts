import { getIcepakTopic } from '../knowledge/icepakReference'
import type { IcepakEditor, IcepakTopic } from '../models/icepakReference'
import { objectPath, objectTypes } from './icepakMenuData'

export type Field = {
  id: string
  label: string
  kind: 'text' | 'number' | 'check' | 'select' | 'range' | 'notes'
  initial?: string
  placeholder?: string
  options?: string[]
  settingsKey?: string
  visibleWhen?: { key: string; values: string[] }
}
export type Tab = { label: string; path: string; fields?: Field[]; subTabs?: Tab[]; links?: [label: string, path: string][] }
export type Panel = { label: string; path: string; tabs: Tab[]; type?: string }

export const field = (id: string, label: string, kind: Field['kind'] = 'text', initial = '', options?: string[]): Field =>
  ({ id, label, kind, initial, options })
const select = (id: string, label: string, ...options: string[]) => field(id, label, 'select', options[0], options)
const number = (id: string, label: string, initial = '') => field(id, label, 'number', initial)
const check = (id: string, label: string) => field(id, label, 'check')
const when = (item: Field, key: string, ...values: string[]) => ({ ...item,visibleWhen:{ key,values } })
const named = [field('name', 'Name'), check('visible', 'Display object')]
const notes = [field('notes', 'Object notes', 'notes')]
const xyz = (prefix: string, label: string, initial = '0', unit = 'm') =>
  ['X','Y','Z'].map((axis) => number(prefix + axis, label + ' ' + axis + ' (' + unit + ')', initial))
const geometry = [...xyz('origin', 'Origin'), ...xyz('size', 'Size', '0.02')]

const objectProperties: Record<string, Field[]> = {
  cabinet: ['X','Y','Z'].flatMap((axis) => ['Min','Max'].map((side) => select(axis + side, axis + ' ' + side, 'Default','Wall','Opening','Grille'))),
  block: [select('block-type','Block type','Solid','Hollow','Fluid','Network'), field('material','Material'),
    select('thermal','Thermal specification','Total power','Temperature dependent','Joule heating'),
    when(number('power','Total power (W)'),'thermal','Total power'), check('sides','Individual sides')],
  pcb: [select('pcb-type','PCB type','Compact','Detailed','Hollow','ECAD'), number('rack-count','Number in rack','4'),
    number('rack-spacing','Rack spacing (m)','0.0125'), field('substrate','Substrate material'), number('power','Total power (W)','1'),
    select('trace','Trace layer type','Simple','Detailed'), check('radiation-low','Radiation · Low side'), check('radiation-high','Radiation · High side')],
  fan: [select('fan-type','Fan type','Intake','Exhaust','Internal'), select('fan-flow','Fan flow','Fixed','Linear','Non-linear'),
    when(select('flow-unit','Flow specification','Mass flow','Volume flow'),'fan-flow','Fixed'),
    when(number('flow','Mass flow (kg/s)','0.001'),'flow-unit','Mass flow'),
    when(number('volume-flow','Volume flow (m³/s)'),'flow-unit','Volume flow'),
    when(number('head','Head (Pa)'),'fan-flow','Linear'), when(number('flow-rate','Flow rate (m³/s)'),'fan-flow','Linear'), number('temperature','Total temperature (°C)'),
    number('pressure','Gauge pressure (Pa)'), check('species','Species')],
  grille: [select('flow-direction','Flow direction','Normal out','Normal in','Bidirectional'),
    select('pressure-loss','Pressure loss','Automatic','Approach','Device','Loss curve')],
  opening: [select('opening','Opening type','Free','Recirc'), when(number('pressure','Gauge pressure (Pa)'),'opening','Free'),
    when(number('temperature','Temperature (°C)'),'opening','Free'), number('flow','Mass flow (kg/s)'), when(check('reverse','No reverse flow'),'opening','Free'),
    when(select('balance','Recirculation balance','Supply','Extract'),'opening','Recirc'),
    when(number('temperature-change','Temperature change (K)'),'opening','Recirc')],
  source: [select('thermal','Thermal specification','Total power','Flux','Temperature dependent','Joule heating'),
    when(number('power','Total power (W)'),'thermal','Total power'), when(number('flux','Heat flux (W/m²)'),'thermal','Flux'),
    check('transient','Transient'), check('radiation','Radiation')],
  wall: [select('motion','Wall type','Stationary','Moving','Symmetry'),
    when(number('velocity','Wall velocity (m/s)'),'motion','Moving'), select('thermal','Thermal boundary','Adiabatic','Flux','Temperature','External'),
    when(number('flux','Heat flux (W/m²)'),'thermal','Flux'), when(number('temperature','Temperature (°C)'),'thermal','Temperature'),
    when(number('ambient','External temperature (°C)'),'thermal','External'), when(number('coefficient','Heat transfer coefficient (W/(m²·K))'),'thermal','External')],
  plate: [select('model','Thermal model','Conducting','Adiabatic'), field('material','Material')],
  enclosure: [select('type','Enclosure type','Open','Thin','Thick'), number('thickness','Thickness (m)'), field('material','Material'), check('radiation','Radiation')],
  periodic: [number('pressure','Pressure gradient (Pa/m)'), number('flow','Mass flow (kg/s)'), number('temperature','Bulk temperature (°C)')],
  'heat-sink': [select('type','Type','Simple','Detailed'), number('fins','Fin count'), number('thickness','Fin thickness (m)'), select('direction','Flow direction','X','Y','Z')],
  resistance: [select('loss','Pressure loss','Loss coefficient','Power law','Loss curve'), select('axis','Loss curve direction','X','Y','Z')],
  'heat-exchanger': [number('loss','Loss coefficient'), number('thermal','Heat transfer (W)')],
  blower: [number('angle','Exit angle (°)'), number('rpm','RPM'), number('power','Power (W)')],
  network: [field('material','Material'), number('power','Total power (W)')],
  materials: [select('type','Material type','Fluid','Solid','Surface'), number('conductivity','Conductivity (W/(m·K))'), check('anisotropy','Anisotropic conductivity'),
    ...['XX','YY','ZZ','XY','XZ','YZ'].map((axis) => number(axis,'Conductivity ' + axis))],
}

const extraObjectTabs: Record<string, Array<[id: string, label: string, fields?: Field[]]>> = {
  fan: [['swirl','Swirl',[number('magnitude','Magnitude'), number('rpm','RPM')]],
    ['options','Options',[check('failed','Failed'), number('free-area','Free Area ratio'), check('guard','Guard'),
      number('hub-power','Hub power (W)'), number('operating-rpm','Operating RPM'), check('transient','Transient strength')]]],
  'heat-sink': [['thermal','Flow/thermal',[field('material','Material'), check('radiation','Radiation'),
    number('bond','Interface / bonding resistance (m²·K/W)')]]],
  network: [['nodes','Nodes',[field('node','Node name'), number('power','Power (W)')]],
    ['links','Links',[field('start','From node'), field('end','To node'), number('resistance','Resistance (K/W)')]]],
}

const mainTab = (base: string, id: string, label: string, fields?: Field[]): Tab => ({ path: id ? base + '/' + id : base, label, fields })
const cabinetPath = objectPath('cabinet')
const packagePath = objectPath('package')
const assemblyPath = objectPath('assembly')

function objectPanel(type: string): Panel {
  const path = objectPath(type)
  const label = type === 'materials' ? 'Materials' : getIcepakTopic(path)?.topic.term ?? type
  const info = mainTab(path, 'info', 'Info', named)
  const note = mainTab(path, 'notes', 'Notes', notes)
  let tabs = [
    info, mainTab(path, 'geometry', 'Geometry', [
      ...geometry, ...(type === 'fan' || type === 'source' ? [select('dimension','Dimension','2D','3D')] : []),
      ...(type === 'fan' ? [select('plane','Plane','YZ','XY','XZ'), number('radius','Radius (m)','0.035'), number('inner-radius','Int radius (m)','0'), field('case','Case information')] : []),
      ...(type === 'periodic' ? [field('side0','Side0'), field('side1','Side1')] : []),
    ]), mainTab(path, 'properties', 'Properties', objectProperties[type]),
    ...(extraObjectTabs[type] ?? []).map(([id, term, fields]) => mainTab(path,id,term,fields)), note,
  ]
  if (path === cabinetPath) tabs[1].fields = [...xyz('origin','Origin'), number('sizeX','Size X (m)','0.20'), number('sizeY','Size Y (m)','0.10'), number('sizeZ','Size Z (m)','0.20')]
  if (type === 'materials') tabs = [info, tabs[2]]
  if (path === packagePath) tabs = [info,
    mainTab(path,'dimensions','Dimensions',[select('type','Package type','PBGA','Cavity Down BGA','FPBGA','Flip-Chip','QFP','QFN','DUAL','Stacked Die','PoP'),
      select('model','Model type','Detailed','CCM','2R','Delphi'), check('symmetry','Symmetry'), check('visibility','Component visibility'), ...geometry]),
    ...[['substrate','Substrate'],['solder','Solder'],['die-mold','Die/Mold']].map(([id,term]) =>
      mainTab(path,id,term,[field('material','Material'), number('thickness','Thickness (m)')])), note]
  if (path === assemblyPath) tabs = [info,
    mainTab(path,'definition','Definition',[select('type','Assembly type','Internal','External'), field('group','Group'), field('project','Project definition'), ...xyz('offset','Offset')]),
    mainTab(path,'meshing','Meshing',[check('separate','Mesh separately'), ...['X','Y','Z'].flatMap((axis) => ['Min','Max'].map((side) => number(axis + side, 'Slack ' + axis + ' ' + side + ' (m)'))),
      select('global','Mesh control','Use global','Copy global','Local'), check('reuse','Reuse mesh'), check('levels','Multi-level')]), note]
  return { path, label, type, tabs }
}

function panel(path: string, label: string, tabs: Array<[id: string, label: string, fields?: Field[], subTabs?: Tab[]]>): Panel {
  return { path, label, tabs: tabs.map(([id, term, fields, subTabs]) => ({ ...mainTab(path, id, term, fields), subTabs })) }
}

const savedAs = (item: Field, settingsKey: string): Field => ({ ...item, settingsKey })
const showOverlay = field('show-overlay','Show overlay','check','yes')
const resultVariable = () => select('variable','Variable','Temperature','Velocity','Pressure')
const runPanels = (path: string) => panel(path,'Parameters and optimization',[
  ['setup','Setup',[savedAs(field('variable','Design variables'),path + (path === 'problem/trials' ? ':parameter' : ':variable')),
    field('primary','Primary functions'), field('compound','Compound functions')]],
  ['trials','Trials',[savedAs(field('values','Parametric trial combinations'),path + ':values'), number('count','Trial count','1'),
    select('run-mode','Run mode','Parametric','Optimization')]],
  ['optimization','Optimization',[savedAs(field('objective','Objective'),path + ':objective'), field('constraints','Constraints'),
    select('algorithm','Algorithm','Box','NLPQL','Screening','MOGA'), savedAs(number('trials','Max evaluations','20'),path + ':trials')]],
  ['run','Run',[number('parallel','Parallel trials','1'), select('mode','Teaching run mode','Start','Resume')]],
])
const reportTitles = { summary:'Summary report', full:'Full report', html:'HTML report' } as const
const reportPanels = Object.entries(reportTitles).map(([id,title]) => {
  const path = 'report/' + id
  const formats = id === 'html' ? ['HTML','Write to window','CSV'] : ['Write to window','CSV','HTML']
  return panel(path,title,[
    ['regions','Regions & Objects',[savedAs(field('region','Target objects'),path + ':region'),
      select('sides','Selected sides','All faces','Selected faces','Min/Max faces')]],
    ['variables','Variables',[savedAs(select('variable','Variable','Temperature','Heat flow','Mass flow','Volume flow','Pressure','Velocity'),path + ':variable'),
      select('statistic','Statistic','Min','Max','Mean')]],
    ['output','Output & Format',[select('format','Write to',...formats), check('images','Include images'), check('tables','Include tables'), field('solution-id','Solution ID')]],
  ])
})
const exportName = savedAs(field('filename','Output name','text','icepak-model'),'file/export:filename')
const importName = savedAs(field('filename','Source file name'),'file/import:filename')
const preferenceOptions = 'edit/preferences/options'
const preferenceDefaults = 'edit/preferences/defaults'

const applicationPanels = [
  panel('problem/basic','Basic parameters',[
    ['general','General setup',[select('time','Time variation','Steady-state','Transient'), check('flow','Flow'), check('energy','Energy'),
      select('regime','Flow regime','Laminar','Turbulent'), ...xyz('gravity','Gravity','0','m/s²'), check('radiation','Radiation'), check('species','Species transport')]],
    ['defaults','Defaults',[number('temperature','Temperature (°C)'), number('pressure','Gauge pressure (Pa)'), number('radiant','Radiation temperature (°C)'), field('fluid','Default fluid'), field('solid','Default solid'), field('surface','Default surface')]],
    ['transient','Transient setup',[number('time-step','Time step (s)'), number('duration','Duration (s)'), number('output','Output interval (s)')]],
    ['advanced','Advanced',[field('profile','Spatial power profile'),
      select('radiation-model','Radiation model','Off','Surface-to-surface','Discrete ordinates (DO)'),
      check('joule','Enable Joule heating'), number('solar','Solar loading (W/m²)','0')]],
  ]),
  panel('model/mesh','Mesh control',[
    ['settings','Settings',[select('type','Mesh type','Mesher-HD','Hexa unstructured','Hexa cartesian'), select('meshPreset','Mesh parameters','Coarse','Normal','Fine'),
      ...xyz('max','Max size','0.02'),
      { ...number('gap','Min elems in gap'), placeholder: '整数 ≥ 1' },
      { ...number('ratio','Max size ratio'), placeholder: '比值 ≥ 1' },
      check('assembly','Mesh assemblies separately')]],
    ['options','Options',[number('height','Init element height (m)'), check('o-grid','O-grid'), number('max-elements','Max elements')]],
    ['settings/multi-level','Multi-level',[check('allow','Allow multi-level'), number('levels','Max levels'), number('buffer','Buffer layers'),
      check('proximity','Proximity'), check('curvature','Curvature')]],
    ['misc','Misc',[check('min-gap','Allow min gap changes'), check('cut-cell','3D cut cell'), check('2d-level','2D multi-level')]],
    ['display','Display',[select('meshStyle','Mesh display','Surface','Wire'), check('meshVisible','Display mesh'),
      select('cutAxis','Cut plane axis','X','Y','Z'), field('cutPosition','Cut plane position','range','50')]],
    ['quality','Quality',[
      select('quality-metric','Quality metric','Face alignment','Volume','Skewness'),
      number('face-align-min','Min face alignment limit','0.15'),
      number('skew-max','Max skewness limit','0.85'),
      check('show-bad','Highlight elements below limit'),
    ]],
  ]),
  panel('solve/settings','Solution settings',[
    ['basic','Basic settings',[number('iterations','Number of iterations','100'), number('convergence','Flow convergence criterion','0.001'),
      number('energy-conv','Energy convergence criterion','1e-7'),
      select('turbulence','Turbulence model','Zero-equation','Two-equation (k-epsilon)','SST k-omega','Laminar')]],
    ['advanced','Advanced settings',[select('scheme','Transport discretization','First order','Second order'), number('relaxation','Under-relaxation','0.7'),
      number('relax-pressure','Pressure relaxation','0.3'), number('relax-temp','Temperature relaxation','1.0'), check('multigrid','Multigrid')]],
    ['parallel','Parallel settings',[number('processes','Processes','1'),
      select('parallel-mode','Parallel configuration','Shared memory','Distributed (MPI)'),
      check('gpu-preview','GPU acceleration preview')]],
  ]),
  panel('solve/run','Run solution',[
    ['general','General setup',[field('id','Solution ID','text','teaching-1'), select('type','Solution type','New','Restart'), number('iterations','Number of iterations','100'), check('sequential','Sequential solution'), check('coupled','Coupled pressure-velocity')]],
    ['advanced','Advanced',[select('execution','Execution','This computer','Another computer'), check('reuse','Reuse mesh'), check('merge','Merge zones'), check('monitor','Start monitor')]],
    ['results','Results',[check('overview','Write overview'), number('autosave','Auto-save interval'), check('restart','Write restart data')]],
  ]),
  panel('edit/preferences','Preferences',[
    ['options','Options',undefined,[
      mainTab(preferenceOptions,'display','Display',[savedAs(select('theme','Display theme','Light','Dark'),preferenceOptions + ':display'),
        check('names','Display object names'), check('axes','Coordinate axes'), check('grid','Visible grid')]),
      mainTab(preferenceOptions,'interaction','Interaction',[check('rotate','Rotate with pointer drag'), check('snap','Snap to grid')]),
      mainTab(preferenceOptions,'editing','Editing',[field('prefix','Object name prefix')]),
      mainTab(preferenceOptions,'printing','Printing',[select('format','Orientation','Landscape','Portrait')]),
      mainTab(preferenceOptions,'misc','Misc',[check('confirm','Confirm destructive operations')]),
      mainTab(preferenceOptions,'libraries','Libraries',[field('location','Library path')]),
    ]],
    ['defaults','Defaults',undefined,[
      mainTab(preferenceDefaults,'meshing','Meshing',[select('preset','Global preset','Coarse','Normal','Fine')]),
      mainTab(preferenceDefaults,'solution','Solution',[savedAs(select('solution','Solution type','Steady-state','Transient'),preferenceDefaults + ':solution'),
        number('iterations','Default number of iterations','100')]),
    ]],
    ['post','Postprocessing',[select('scale','Color scale','Automatic','Fixed')]],
    ['apply','Apply',[select('scope','Apply to','This project','All projects')]],
  ]),
  runPanels('solve/optimization'),
  runPanels('problem/trials'),
  panel('post/object-face','Object face',[
    ['definition','Definition',[savedAs(field('object','Object'),'post/object-face:object'), field('faces','Selected faces'), showOverlay]],
    ['contours','Contours',[resultVariable(), select('bands','Fill','Solid fill','Banded','Line'),
      number('levels','Color levels','12'), number('min','Minimum range'), number('max','Maximum range')]],
    ['vectors','Vectors',[check('visible','Show vectors'), number('scale','Vector scale','1'), select('style','Vector size','Uniform','Proportional')]],
    ['particles','Particles',[check('traces','Particle traces'), number('seeds','Seed count','10'), select('color','Color by','Speed','Temperature','Particle ID')]],
  ]),
  panel('post/plane-cut','Plane cut',[
    ['definition','Definition',[savedAs(select('cutAxis','Axis','X','Y','Z'),'post/plane-cut:cutAxis'),
      savedAs(field('cutPosition','Position','range','50'),'post/plane-cut:cutPosition'), showOverlay]],
    ['contours','Contours',[savedAs(check('contours','Show contours'),'post/plane-cut:contours'), resultVariable(),
      select('bands','Fill style','Solid fill','Banded','Line'), number('levels','Color levels','12')]],
    ['vectors','Vectors',[savedAs(field('vectors','Show vectors','check','yes'),'post/plane-cut:vectors'),
      number('scale','Vector scale','1'), number('spacing','Vector spacing')]],
    ['particles','Particles',[check('traces','Show particle traces'), number('density','Seed density','10')]],
  ]),
  panel('post/isosurface','Isosurface',[
    ['definition','Definition',[select('variable','Variable','Temperature','Speed','Pressure'), number('value','Isosurface value'), showOverlay]],
    ['contours','Contours',[select('color','Color by variable','Temperature','Speed','Pressure'), number('levels','Color levels','12')]],
    ['vectors','Vectors',[check('visible','Show vectors'), number('scale','Vector scale','1')]],
    ['options','Options',[field('transparency','Transparency','range','35'), select('shading','Shading','Smooth','Flat','Wire')]],
  ]),
  panel('model/radiation','Radiation form factors',[
    ['method','Method & Resolution',[select('model','Model','Hemicube','Ray tracing'), number('resolution','Resolution'),
      number('iterations','Max iterations'), number('criterion','Convergence criterion')]],
    ['surfaces','Surface Groups',[field('objects','Participating objects'), check('emissivity','Surface emissivity check'), check('clustering','Face clustering'),
      savedAs(field('from','From surface'),'model/radiation:from'), savedAs(field('to','To surface'),'model/radiation:to')]],
    ['compute','Compute & Check',[check('sum','Form factor sum check'), check('visibility','Shadowing/visibility check'),
      check('reuse','Reuse existing view factors'), savedAs(number('factor','Form factor'),'model/radiation:factor')]],
  ]),
  ...reportPanels,
  panel('file/import','Import',[
    ['ecad','ECAD (IDF / IDX)',[importName, select('format','Format','IDF','IDX'), check('units','Check source units')]],
    ['electronics','ECXML / JEDEC',[importName, select('format','Format','ECXML','JEDEC'), check('materials','Map materials')]],
    ['powermaps','Powermaps / CSV',[importName, select('format','Format','Powermap','CSV'), field('target','Target object')]],
  ]),
  panel('file/export','Export',[
    ['aedt','AEDT Script',[exportName, check('materials','Include materials')]],
    ['cfd-post','CFD-Post / Mechanical',[exportName, select('target','Target','CFD-Post','Mechanical'), field('solution','Solution ID')]],
    ['table','CSV / ECXML / IDF',[exportName, select('format','Format','CSV','ECXML','IDF'), check('units','Include units')]],
  ]),
  panel('file/cleanup','Cleanup',[
    ['mesh-results','Mesh & Results',[check('mesh','Remove teaching mesh'), check('results','Clear teaching results')]],
    ['temporary','Temporary & Logs',[field('trash','Empty teaching Trash','check','yes'), check('logs','Clear teaching logs')]],
    ['archive','Archive Compression',[check('settings','Include project settings'), check('objects','Include objects')]],
  ]),
]

const simpleFields: Record<string, Field[]> = {
  'file/new': [field('projectName','Project name','text','pcb-cabinet')],
  'file/open': [select('source','Project source','Sample cabinet','Saved browser project')],
  'file/save-as': [field('projectName','Project name','text','pcb-cabinet')],
  'file/image': [field('filename','Image name','text','icepak-view')],
  'model/limits': [number('power','Power limit (W)'), number('temperature','Temperature limit (°C)')],
  'model/priorities': [field('object','Object'), number('priority','Priority')],
  'model/cutouts': [field('object','Object'), field('cutout','Cutout object')],
  'model/move': xyz('offset','Offset'),
  'model/copy': xyz('offset','Offset','0.01'),
  'problem/title': [field('title','Project title'), field('notes','Project notes','notes')],
  'problem/coordinate': xyz('origin','Origin'),
  'edit/find': [field('name','Find object name')],
  'edit/find/name': [field('name','Find object name')],
  'edit/find/tree': [field('name','Find object name')],
  'edit/find/next': [field('name','Find object name')],
  'edit/annotations': [field('text','Annotation')],
  'view/lights': [field('light','Light intensity','range','70')],
  'view/toolbars': [check('file','File commands'), check('view','Viewing options'), check('model','Object creation')],
  'post/point': xyz('origin','Probe'),
  'post/surface-probe': [field('object','Surface')],
  'post/transient': [number('time','Time (s)')],
  'post/load': [field('id','Solution ID')],
  'post/units': [select('temperature','Temperature','°C','K','°F'), select('velocity','Velocity','m/s','ft/s')],
}

export const panels = [...['cabinet', ...objectTypes.map(([id]) => id)].map(objectPanel), ...applicationPanels]
const byPath = new Map(panels.map((item) => [item.path, item]))
const registeredPaths = new Set(panels.flatMap(({ path, tabs }) => [path, ...tabs.flatMap((tab) =>
  [tab.path, ...(tab.subTabs ?? []).map((subTab) => subTab.path)])]))
export const isRegisteredPanelPath = (path: string) => registeredPaths.has(path)
const extraLabels: Record<string,string> = {
  'post/surface-probe':'Surface probe', 'problem/title':'Title/notes', 'problem/trials':'Parameters and trials',
  'model/edit':'Edit object', 'model/delete':'Delete object', 'model/move':'Move object', 'model/copy':'Copy object',
  'view/visible':'Visible object types', 'post/object-face':'Object face',
}
export const extraLinks: Record<string, [string,string][]> = {
  'model/create/block/properties': [['Temperature-dependent curve','model/create/block/properties/thermal/curve'],
    ['Joule heating','model/create/block/properties/thermal/joule'], ['Individual sides','model/create/block/properties/surface/sides']],
  'model/create/plate/properties': [['Low side','model/create/plate/properties/sides/low'], ['High side','model/create/plate/properties/sides/high']],
  'model/create/fan/properties': [['Curve specification','model/create/fan/properties/fan-flow/non-linear/curve']],
  'model/create/grille/properties': [['Loss curve','model/create/grille/properties/pressure-loss/curve']],
  'model/create/opening/properties': [['Turbulence','model/create/opening/properties/free/turbulence']],
  'model/create/source/properties': [
    ['Temperature dependent','model/create/source/properties/thermal/temperature-dependent'],
    ['Joule heating','model/create/source/properties/thermal/joule'],
    ['Transient','model/create/source/properties/transient'],
  ],
  'model/create/pcb/properties': [['Configure Vias','model/create/pcb/properties/type/compact/vias']],
  'model/create/blower/properties': [['Blower curve','model/create/blower/properties/curve']],
  'model/create/resistance/properties': ['X','Y','Z'].map((axis) => ['Loss curve ' + axis,'model/create/resistance/properties/curve/' + axis.toLowerCase()]),
  'model/materials/properties': [['Temperature-dependent curve','model/materials/temperature']],
  'model/mesh/settings': [['Object params → Edit','model/mesh/settings/local'], ['Edit size regions','model/mesh/settings/multi-level/regions']],
  'model/mesh/settings/multi-level': [['Edit size regions','model/mesh/settings/multi-level/regions']],
  'post/object-face': [['Object face contours','post/object-face/contours']],
  'post/plane-cut': [['Vector parameters','post/plane-cut/vectors'], ['Contour parameters','post/plane-cut/contours']],
}
const timeCurve: IcepakEditor = { kind: 'curve', columns: ['Time (s)','Value'], minimumRows: 2, xMin: 0 }
const lossCurve: IcepakEditor = { kind:'curve', columns:['Velocity (m/s)','Pressure drop (Pa)'], minimumRows:2, xMin:0, yMin:0 }
export const extraEditors: Record<string, IcepakEditor> = {
  'model/create/block/properties/thermal/curve': { kind:'curve', columns:['Temperature (°C)','Power (W)'], minimumRows:2 },
  'model/create/source/properties/thermal/temperature-dependent': { kind:'curve', columns:['Temperature (°C)','Power (W)'], minimumRows:2 },
  'model/create/blower/properties/curve': { kind:'curve', columns:['Volume flow (m³/s)','Pressure rise (Pa)'], minimumRows:2, xMin:0 },
  'model/materials/temperature': { kind:'curve', columns:['Temperature (°C)','Conductivity (W/(m·K))'], minimumRows:2, yMin:0 },
  'model/create/fan/options/failed/loss-curve': lossCurve,
  'model/create/resistance/properties/curve': lossCurve,
  'model/create/resistance/properties/curve/x': lossCurve,
  'model/create/resistance/properties/curve/y': lossCurve,
  'model/create/resistance/properties/curve/z': lossCurve,
  'problem/basic/transient/time-profile': timeCurve, 'model/create/fan/options/transient': timeCurve,
  'model/create/source/properties/transient': timeCurve,
}

export function topicForPath(path: string) {
  let current = path
  while (current) {
    const found = getIcepakTopic(current)
    if (found) return found
    if (!current.includes('/')) break
    current = current.slice(0, current.lastIndexOf('/'))
  }
  return getIcepakTopic('model')!
}

const historicalTabs: Record<string, string> = {
  'file/import/idf':'ecad', 'file/import/idx':'ecad', 'file/import/ecxml':'electronics',
  'file/import/jedec':'electronics', 'file/import/other':'powermaps', 'file/export/csv':'table',
}

export function getPanel(input: string, label?: string) {
  const path = getIcepakTopic(input)?.path ?? input
  let current = path
  while (current.includes('/')) {
    const definition = byPath.get(current)
    if (definition) {
      const tab = [...definition.tabs].sort((a,b) => b.path.length - a.path.length)
        .find((item) => path === item.path || path.startsWith(item.path + '/'))
      const related = historicalTabs[path] ? definition.tabs.find((item) => item.path === definition.path + '/' + historicalTabs[path])
        : path === 'model/materials/temperature' ? definition.tabs[1]
        : definition.type === 'package' && path !== definition.path ? definition.tabs[1] : undefined
      return { definition, tab: tab ?? related ?? definition.tabs[0], path }
    }
    current = current.slice(0, current.lastIndexOf('/'))
  }
  const exact = getIcepakTopic(path)
  const title = extraLabels[path] ?? label ?? exact?.topic.term ?? path.split('/').at(-1) ?? path
  const fields = simpleFields[path] ?? (path.startsWith('model/align') || path.startsWith('model/morph')
    ? [field('target','Target object'), select('axis','Axis','X','Y','Z')]
    : path.startsWith('report/') ? [field('region','Report region'), select('variable','Variable','Temperature','Velocity','Pressure')]
    : undefined)
  const definition = panel(path, title, [['', title, fields]])
  return { definition, tab: definition.tabs[0], path }
}

const nestedFields: Record<string, Field[]> = {
  'model/create/block/properties/thermal/joule': [number('current','Current (A)'), number('resistance','Electrical resistance (Ω)')],
  'model/create/block/properties/surface/sides': ['X','Y','Z'].flatMap((axis) => ['Min','Max'].map((side) => number(axis + side, axis + ' ' + side + ' heat flux (W/m²)'))),
  'model/create/plate/properties/sides/low': [number('power','Power (W)'), number('flux','Heat flux (W/m²)')],
  'model/create/plate/properties/sides/high': [number('power','Power (W)'), number('flux','Heat flux (W/m²)')],
  'model/create/opening/properties/free/turbulence': [number('intensity','Turbulence intensity (%)'), number('length','Length scale (m)')],
  'model/create/source/properties/thermal/joule': [number('current','Current (A)'), number('resistivity','Electrical resistivity (Ω·m)'), select('axis','Current direction','X','Y','Z')],
  'model/mesh/settings/local': [field('object','Object name'), ...xyz('max','Max size','0.01')],
  'model/mesh/settings/multi-level/regions': [...xyz('origin','Origin'), ...xyz('size','Size','0.01'), number('level','Mesh level')],
  'solve/run/general/coupled': [check('pseudo','Pseudo transient'), number('higher','High order term relaxation')],
  'solve/run/advanced/monitor': [check('residual','Residuals'), check('temperature','PCB temperature'), check('diagnostic','Diagnostic output')],
  'model/create/pcb/geometry/ecad': [field('file','ECAD source name'), number('trace-layers','Trace layers')],
  'model/create/fan/properties/species': [field('species','Species'), number('fraction','Mass fraction')],
}

export function subPanelFields(path: string) {
  return nestedFields[path] ?? []
}

export function topicSelection(topic: IcepakTopic, path: string) {
  const exclusive = new Set(['time','regime','fan-type','fan-flow','type','thermal','trace','mesh-type','solution-type','pressure','wall-type'])
  return Boolean(topic.children?.length && exclusive.has(topic.id) && !path.startsWith('model/mesh/settings/multi-level'))
}
