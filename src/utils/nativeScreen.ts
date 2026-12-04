import { registerPlugin } from '@capacitor/core'
import { getAppRuntimePlatform } from './nativeRuntime'

export type ScreenOrientationMode = 'landscape' | 'portrait' | 'auto'

export type NativeScreenState = {
  orientation: 'landscape' | 'portrait'
  mode: ScreenOrientationMode
  immersive: boolean
}

interface ScreenControlPlugin {
  setOrientation(options: { mode: ScreenOrientationMode }): Promise<NativeScreenState>
  setImmersive(options: { enabled: boolean }): Promise<NativeScreenState>
  getState(): Promise<NativeScreenState>
}

const screenControl = registerPlugin<ScreenControlPlugin>('ScreenControl')

export function isAndroidAppRuntime() {
  return getAppRuntimePlatform() === 'capacitor-android'
}

export async function setNativeOrientation(mode: ScreenOrientationMode) {
  return isAndroidAppRuntime() ? screenControl.setOrientation({ mode }) : null
}

export async function setNativeImmersive(enabled: boolean) {
  return isAndroidAppRuntime() ? screenControl.setImmersive({ enabled }) : null
}

export async function getNativeScreenState() {
  return isAndroidAppRuntime() ? screenControl.getState() : null
}

export function isLandscapeViewport() {
  return window.matchMedia?.('(orientation: landscape)').matches ?? window.innerWidth > window.innerHeight
}
