import { ComsolIcon, type ComsolIconName } from '../ComsolIcons'
import { ribbon } from '../comsolRibbonData'
import type { ComsolLanguage } from '../../models/comsolLesson'
import { ComsolTabs } from './ComsolTabs'

const commandIcons: Record<string, ComsolIconName> = {
  'Application Builder': 'builder', 'Model Manager': 'manager', Windows: 'windows', 'Reset Desktop': 'reset',
  'Add Component': 'component', Parameters: 'parameters', Variables: 'variables', Functions: 'functions',
  'Component Couplings': 'couplings', Selections: 'selections', 'Build All': 'build', Import: 'importData',
  'Add Material': 'addMaterial', 'Blank Material': 'blankMaterial', 'Add Physics': 'addPhysics', 'Add Multiphysics': 'multiphysics',
  'Build Mesh': 'mesh', 'Add Study': 'addStudy', Compute: 'compute',
  'Local Variables': 'variables', Analytic: 'analytic', Interpolation: 'interpolation', Piecewise: 'piecewise', Step: 'step',
  'Explicit Selection': 'selections', 'Box Selection': 'boxSelection', 'Domain Probe': 'probe',
  'Boundary Probe': 'boundaryProbe', 'Point Probe': 'pointProbe', 'Integration Coupling': 'integral', 'Average Coupling': 'average',
  'Coordinate System': 'coords', 'Identity Pair': 'pair', 'Deforming Domain': 'deform',
  'Build Selected': 'buildSelected', Export: 'share', Block: 'block', Cylinder: 'cylinder', Sphere: 'sphere', 'Work Plane': 'plane',
  Extrude: 'extrude', Revolve: 'revolve', Fillet: 'fillet', Union: 'union', Difference: 'difference', Intersection: 'intersection',
  'Form Union / Assembly': 'assembly', Array: 'array', Mirror: 'mirror', Move: 'move', Measure: 'measure',
  'Browse Materials': 'browseMaterial', 'Global Materials': 'globalMaterial', Copper: 'copper', 'Titanium beta-21S': 'titanium',
  Air: 'air', 'Water, liquid': 'water', Aluminum: 'aluminum', Silicon: 'silicon',
  'Current Conservation': 'current', Solid: 'solid', Fluid: 'fluid', 'Heat Source': 'heatSource', 'Electric Potential': 'potential',
  Ground: 'ground', 'Electric Insulation': 'insulation', 'Heat Flux': 'heatFlux', Temperature: 'temperature',
  'Thermal Insulation': 'thermalInsulation', 'Surface-to-Ambient Radiation': 'radiation', Inlet: 'inlet', Outlet: 'outlet',
  Wall: 'wall', 'Electromagnetic Heating (emh)': 'joule', 'Nonisothermal Flow (nitf)': 'nonisothermal',
  'Clear Mesh': 'clearMesh', Statistics: 'statistics', 'Mesh:Plot': 'meshPlot',
  'Physics-controlled': 'physicsMesh', 'User-controlled': 'userMesh', 'Free Tetrahedral': 'tetra', Swept: 'swept',
  'Boundary Layers': 'layers', Size: 'size', Distribution: 'distribution', 'Corner Refinement': 'corner', Adapt: 'adapt',
  'Get Initial Value': 'initial', 'Update Solution': 'updateSolution', Stationary: 'stationary', 'Time Dependent': 'timeDep',
  Eigenfrequency: 'eigenfreq', 'Frequency Domain': 'freqDomain', 'Parametric Sweep': 'sweep', 'Show Default Solver': 'solver',
  'Fully Coupled': 'coupled', Segregated: 'segregated', 'Direct / Iterative': 'directIter',
  '3D Plot Group': 'plot3d', '2D Plot Group': 'plot2d', '1D Plot Group': 'plot1d', Surface: 'surface', Volume: 'volume',
  Slice: 'slice', 'Arrow Volume': 'arrows', Streamline: 'streamline', Isosurface: 'isosurface', 'Line Graph': 'line',
  'Cut Plane': 'cutPlane', 'Cut Line 3D': 'cutLine', 'Volume Maximum': 'maximum', 'Surface Integration': 'integral',
  'Global Evaluation': 'globalEval', Table: 'table', 'Image Snapshot': 'snapshot', 'Export Data': 'exportData', Report: 'report',
  'Form Editor': 'formEditor', 'Method Editor': 'methodEditor', 'Record Method': 'record', 'Compact History': 'compact',
  'Save as Java File': 'java', 'Add-in Libraries': 'addons',
  Plot: 'plot', Contour: 'contour', 'Color Table': 'palette', 'Export Image': 'share', Animation: 'animation',
  Rectangle: 'rectangle', Circle: 'circle', Polygon: 'polygon', Chamfer: 'chamfer',
  'Work Plane / Sketch:Fillet': 'sketchFillet', 'Work Plane / Sketch:Union': 'sketchUnion',
  'Work Plane / Sketch:Difference': 'sketchDifference', 'Work Plane / Sketch:Build All': 'sketchBuild',
}

export function ComsolRibbon({ active, context, language, choose, execute }: {
  active: string; context: string; language: ComsolLanguage; choose: (tab: string) => void; execute: (action: string, label: string) => void
}) {
  const tabs = ribbon.filter(({ title }, index) => index < 10 || title === context)
  const selected = tabs.find(({ title }) => title === active) ?? tabs[1]
  return <section className="cs-ribbon" aria-label="Ribbon">
    <ComsolTabs label="Ribbon" tabs={tabs.map(({ title }) => title)} current={selected.title} onChange={choose} renderTab={(title) => {
      const zh = tabs.find((tab) => tab.title === title)?.zh
      return language === 'zh' ? zh : language === 'both' ? <>{title} <small className="cs-tab-zh">{zh}</small></> : title
    }}>
      <div className="cs-command-rail">{selected.title === 'File' ? <button type="button" onClick={() => choose('File')}><ComsolIcon name="open" /> Open File workspace</button> :
        selected.groups.map((group) => <section key={group.title} className="cs-command-group" aria-label={group.title}>
          <div>{group.commands.map(({ label, zh, action, note }) => <button type="button" key={label} aria-label={label}
            title={note} onClick={() => execute(action, label)}>
            <ComsolIcon name={commandIcons[selected.title + ':' + label] ?? commandIcons[label]} />
            <span>{language === 'zh' ? zh : label}{language === 'both' && <small>{zh}</small>}</span>
          </button>)}</div>
          <small className="cs-command-caption">{group.title}</small>
        </section>)}
      </div>
    </ComsolTabs>
  </section>
}
