import { NavLink } from 'react-router-dom'

const workbenches = [
  ['/', 'CFD Assistant'],
  ['/spaceclaim-guide', 'SpaceClaim'],
  ['/ansys-meshing', 'Ansys Meshing'],
  ['/fluent-meshing', 'Fluent Meshing'],
  ['/fluent-guide', 'Fluent Solution'],
  ['/icepak-guide', 'Icepak'],
  ['/comsol-guide', 'COMSOL'],
  ['/starccm-guide', 'STAR-CCM+'],
  ['/cfd-post', 'CFD-Post'],
  ['/tecplot-guide', 'Tecplot 360'],
  ['/matlab-guide', 'MATLAB & Simulink'],
] as const

export function WorkbenchSwitcher() {
  return <nav className="workbench-switcher" aria-label="Workbench switcher">
    {workbenches.map(([to,label])=><NavLink key={to} to={to} end>{label}</NavLink>)}
  </nav>
}
