import { useState } from 'react'
import { ComsolIcon } from '../ComsolIcons'
import type { ComsolNode } from '../comsolModelTree'
import type { ComsolLanguage } from '../../models/comsolLesson'

const nodeIcons: Record<string, string> = {
  parameters: 'parameters', 'busbar-selection': 'selections', 'bolt-selection': 'boxSelection', probe: 'probe', view: 'view',
  wp1: 'plane', wp2: 'plane', ext1: 'extrude', ext2: 'extrude', union: 'assembly',
  'mat-copper': 'copper', 'mat-titanium-beta-21s': 'titanium', 'mat-air': 'air', 'mat-water-liquid': 'water',
  'mat-aluminum': 'aluminum', 'mat-silicon': 'silicon',
  ec: 'current', conservation: 'current', potential: 'potential', ground: 'ground', 'insulation-ec': 'insulation',
  ht: 'temperature', solid: 'solid', 'heat-flux': 'heatFlux', 'insulation-ht': 'thermalInsulation', 'ambient-radiation': 'radiation',
  spf: 'fluid', inlet: 'inlet', outlet: 'outlet', wall: 'wall', multiphysics: 'multiphysics', emh: 'joule', nitf: 'nonisothermal',
  size: 'size', tetra: 'tetra', layers: 'layers', sweep: 'sweep', coupled: 'coupled', linear: 'directIter',
  'cut-plane': 'cutPlane', 'cut-line': 'cutLine', maximum: 'maximum', integration: 'integral', evaluation: 'globalEval',
  tables: 'table', table: 'table', 'temp-surface': 'surface', 'potential-surface': 'surface', export: 'exportData', reports: 'report',
}

export function ComsolModelBuilder({ nodes, selected, more, language, onSelect, toggleMore, onDelete }: {
  nodes: ComsolNode[]; selected: string; more: boolean; language: ComsolLanguage; onSelect: (id: string) => void; toggleMore: () => void; onDelete: () => void
}) {
  const [collapsed, setCollapsed] = useState<string[]>([])
  const [filter, setFilter] = useState('')
  const needle = filter.trim().toLowerCase()
  const nodeButton = (node: ComsolNode) => <button type="button" className="cs-node" aria-current={node.id === selected ? 'true' : undefined}
    aria-label={node.label} data-node={node.id} title={node.label + ' · ' + node.zh} onClick={() => onSelect(node.id)}>
    <ComsolIcon name={nodeIcons[node.id] ?? node.kind} size={15} />
    <span>{language === 'zh' ? node.zh || node.label : node.label}
      {language === 'both' && node.zh && node.zh !== node.label && <small className="cs-node-zh">{node.zh}</small>}
    </span>
  </button>
  const renderBranch = (parent: string, level: number) => nodes.filter((node) => node.parent === parent).map((node) => {
    const hasChildren = nodes.some((item) => item.parent === node.id)
    const open = !collapsed.includes(node.id)
    return <li key={node.id}>
      <div className="cs-tree-row" style={{ paddingInlineStart: (level - 1) * 10 + 4 }}>
        {hasChildren ? <button className="cs-branch" aria-label={(open ? 'Collapse ' : 'Expand ') + node.label}
          aria-expanded={open} onClick={() => setCollapsed((list) => open ? [...list, node.id] : list.filter((id) => id !== node.id))}>
          {open ? '▾' : '▸'}
        </button> : <span className="cs-branch" />}
        {nodeButton(node)}
      </div>
      {hasChildren && open && <ul>{renderBranch(node.id, level + 1)}</ul>}
    </li>
  })
  return <section className="cs-panel cs-tree" aria-label="Model Builder">
    <h2>Model Builder</h2>
    <div className="cs-tree-tools">
      <button title="Expand All" aria-label="Expand All" onClick={() => setCollapsed([])}>⊞</button>
      <button title="Collapse All" aria-label="Collapse All" onClick={() => setCollapsed(nodes.map(({ id }) => id))}>⊟</button>
      <button aria-pressed={more} title="Show More Options" aria-label="Show More Options" onClick={toggleMore}>⚙</button>
      <button title="Delete Selected" aria-label="Delete Selected" onClick={onDelete}><ComsolIcon name="delete" size={15} /></button>
      <input aria-label="Filter tree" placeholder="Filter tree" value={filter} onChange={(event) => setFilter(event.target.value)} />
    </div>
    <ul className="cs-tree-scroll">{needle ? nodes.filter((node) => (node.label + ' ' + node.zh).toLowerCase().includes(needle)).map((node) =>
      <li key={node.id}>{nodeButton(node)}</li>
    ) : renderBranch('', 1)}</ul>
  </section>
}
