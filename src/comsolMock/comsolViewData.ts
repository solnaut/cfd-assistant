export const colorTables = {
  RainbowLight: ['#4474d7', '#37b8de', '#5acda2', '#f3dc65', '#ec8056', '#c74460'],
  ThermalLight: ['#343681', '#7262bf', '#b16bb1', '#e88b90', '#f8ba7f', '#ffdf95'],
  Viridis: ['#452568', '#405486', '#2b7e86', '#35a87c', '#82ca58', '#dfde3f'],
  Plasma: ['#4a2299', '#8232a8', '#b74896', '#e07175', '#f4a753', '#f9df54'],
}
export type ColorTable = keyof typeof colorTables

export interface Camera {
  yaw: number; pitch: number; zoom: number; centerX: number; centerY: number; box: boolean; wire: boolean; transparent: boolean;
  clip: boolean; mode: 'Domains' | 'Boundaries'; light: boolean
}
export const defaultCamera: Camera = { yaw: -0.58, pitch: 0.54, zoom: 1, centerX: 0, centerY: 0, box: false, wire: false, transparent: false, clip: false, mode: 'Domains', light: true }
export const graphicsTools = [
  ['Zoom In', 'zoom-in', '+'], ['Zoom Out', 'zoom-out', '−'], ['Zoom Box', 'box', '⊡'], ['Zoom Extents', 'extents', '⌗'],
  ['Go to Default View', 'default', '⌂'], ['XY View', 'xy', 'XY'], ['YZ View', 'yz', 'YZ'], ['ZX View', 'zx', 'ZX'],
  ['Wireframe Rendering', 'wire', '◇'], ['Transparency', 'transparent', '◩'], ['Clip Plane', 'clip', '◫'],
  ['Select Domains', 'Domains', '▣'], ['Select Boundaries', 'Boundaries', '⬡'], ['Scene Light', 'light', '☀'], ['Image Snapshot', 'snapshot', '↓'],
] as const
