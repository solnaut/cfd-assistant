import { Capacitor } from '@capacitor/core'

export type AppRuntimePlatform = 'tauri' | 'capacitor-android' | 'capacitor-other' | 'web'

export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window
}

export function isCapacitorNativeRuntime(): boolean {
  try {
    return typeof window !== 'undefined' && Capacitor.isNativePlatform()
  } catch {
    return false
  }
}

export function getAppRuntimePlatform(): AppRuntimePlatform {
  if (isTauriRuntime()) {
    return 'tauri'
  }
  if (isCapacitorNativeRuntime()) {
    try {
      return Capacitor.getPlatform() === 'android' ? 'capacitor-android' : 'capacitor-other'
    } catch {
      return 'capacitor-other'
    }
  }
  return 'web'
}

export function isNativeAppRuntime(): boolean {
  return getAppRuntimePlatform() !== 'web'
}
