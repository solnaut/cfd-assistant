import { thermalPanes } from './thermalManagement'

// Only list blocks with a documented library location. Concepts and workflows stay in the lessons.
const foundation = 'Simscape / Foundation Library / '
const fluids = 'Simscape / Fluids / '
const groups: [string,string,string[]][] = [
  [foundation+'Thermal / Thermal Elements','simscape',['Thermal Reference','Thermal Mass','Thermal Resistance','Conductive Heat Transfer','Convective Heat Transfer','Radiative Heat Transfer']],
  [foundation+'Thermal / Thermal Sources','simscape',['Controlled Heat Flow Rate Source','Controlled Temperature Source']],
  [foundation+'Thermal / Thermal Sensors','simscape',['Temperature Sensor','Heat Flow Rate Sensor']],
  [foundation+'Thermal Liquid / Utilities','simscape',['Thermal Liquid Settings (TL)']],
  [foundation+'Thermal Liquid / Elements','simscape',['Pipe (TL)','Reservoir (TL)']],
  [foundation+'Thermal Liquid / Sources','simscape',['Flow Rate Source (TL)']],
  [foundation+'Moist Air / Elements','simscape',['Pipe (MA)']],
  ['Simscape / Utilities','simscape',['Solver Configuration','Simulink-PS Converter','PS-Simulink Converter']],
  [fluids+'Moist Air / Turbomachinery','hydro',['Fan (MA)']],
  [fluids+'Thermal Liquid / Pumps & Motors','hydro',['Centrifugal Pump (TL)']],
  [fluids+'Thermal Liquid / Valves & Orifices / Directional Control Valves','hydro',['3-Way Directional Valve (TL)']],
  [fluids+'Heat Exchangers / Thermal Liquid','hydro',['Plate Heat Exchanger (TL-TL)']],
  [fluids+'Heat Exchangers / Thermal Liquid - Moist Air','hydro',['Heat Exchanger (TL-MA)']],
  ['Simscape / Battery / Cells','simscape-battery',['Battery Equivalent Circuit']],
  ['Simulink / Continuous','simulink',['PID Controller']],
  ['Simulink / Discontinuities','simulink',['Relay']],
]

export const libraryEntries = groups.flatMap(([path,product,names]) => names.map(name => ({
  path,
  page: thermalPanes.find(p => p.name === name)!,
  url: 'https://www.mathworks.com/help/'+product+'/ref/'+name.toLowerCase().replace(/[^a-z0-9]/g,'')+'.html',
})))
