import { render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AppUpdater } from '../components/AppUpdater'
import { compareSemver, isNewerAndroidRelease } from '../utils/appUpdater'
import { getAppRuntimePlatform, isNativeAppRuntime } from '../utils/nativeRuntime'

describe('Native runtime detection and app updater helpers', () => {
  afterEach(() => {
    delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__
  })

  it('defaults to web runtime and renders nothing in AppUpdater on browser pages', () => {
    expect(getAppRuntimePlatform()).toBe('web')
    expect(isNativeAppRuntime()).toBe(false)
    const { container } = render(<AppUpdater />)
    expect(container.firstChild).toBeNull()
  })

  it('detects Tauri runtime when __TAURI_INTERNALS__ is present', () => {
    ;(window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {}
    expect(getAppRuntimePlatform()).toBe('tauri')
    expect(isNativeAppRuntime()).toBe(true)
  })

  it('compares semantic versions and Android versionCode accurately', () => {
    expect(compareSemver('0.2.0', '0.1.0')).toBe(1)
    expect(compareSemver('v0.1.0', '0.1.0')).toBe(0)
    expect(compareSemver('0.1.0', '0.1.1')).toBe(-1)
    expect(compareSemver('1.0.0', '0.9.9')).toBe(1)

    expect(isNewerAndroidRelease({ version: '0.1.0', versionCode: 1 }, '0.1.0', 1)).toBe(false)
    expect(isNewerAndroidRelease({ version: '0.1.0', versionCode: 2 }, '0.1.0', 1)).toBe(true)
    expect(isNewerAndroidRelease({ version: '0.2.0', versionCode: 1 }, '0.1.0', 2)).toBe(true)
    expect(isNewerAndroidRelease({ version: '0.0.9', versionCode: 9 }, '0.1.0', 1)).toBe(false)
  })
})
