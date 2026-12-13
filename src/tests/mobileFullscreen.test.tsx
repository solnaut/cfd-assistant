import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MobileFullscreenButton } from '../components/MobileFullscreenButton'

const native = vi.hoisted(() => ({
  platform: vi.fn(() => 'web'),
  setOrientation: vi.fn(),
  setImmersive: vi.fn(),
  getState: vi.fn(),
}))

vi.mock('../utils/nativeRuntime', () => ({ getAppRuntimePlatform: native.platform }))
vi.mock('@capacitor/core', () => ({ registerPlugin: () => native }))

const root = document.documentElement
const originalElement = Object.getOwnPropertyDescriptor(document, 'fullscreenElement')
const originalRequest = Object.getOwnPropertyDescriptor(root, 'requestFullscreen')
const originalExit = Object.getOwnPropertyDescriptor(document, 'exitFullscreen')

beforeEach(() => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false })))
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
  native.platform.mockReturnValue('web')
  if (originalElement) Object.defineProperty(document, 'fullscreenElement', originalElement)
  else Reflect.deleteProperty(document, 'fullscreenElement')
  if (originalRequest) Object.defineProperty(root, 'requestFullscreen', originalRequest)
  else Reflect.deleteProperty(root, 'requestFullscreen')
  if (originalExit) Object.defineProperty(document, 'exitFullscreen', originalExit)
  else Reflect.deleteProperty(document, 'exitFullscreen')
  root.classList.remove('mobile-focus-view', 'mobile-landscape-active')
})

describe('Mobile fullscreen', () => {
  it('preserves the fullscreen controls if the native exit is denied', async () => {
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: root })
    Object.defineProperty(document, 'exitFullscreen', {
      configurable: true, value: vi.fn().mockRejectedValue(new Error('Exit denied')),
    })
    render(<MobileFullscreenButton />)
    fireEvent.click(screen.getByRole('button', { name: '退出全屏' }))
    expect(await screen.findByRole('status')).toHaveTextContent('请通过浏览器的退出全屏操作返回。')
    expect(screen.getByRole('button', { name: '退出全屏' })).toHaveAttribute('aria-pressed', 'true')
  })
  it('uses the native fullscreen state and responds to an external exit', async () => {
    let element: Element | null = null
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => element })
    const requestFullscreen = vi.fn(async () => {
      element = root
      document.dispatchEvent(new Event('fullscreenchange'))
    })
    Object.defineProperty(root, 'requestFullscreen', { configurable: true, value: requestFullscreen })
    render(<MobileFullscreenButton />)

    fireEvent.click(screen.getByRole('button', { name: '全屏' }))
    expect(await screen.findByRole('button', { name: '退出全屏' })).toHaveAttribute('aria-pressed', 'true')
    expect(requestFullscreen).toHaveBeenCalledOnce()

    element = null
    fireEvent(document, new Event('fullscreenchange'))
    expect(screen.getByRole('button', { name: '全屏' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('offers an exit from focus view via button or Escape when the browser denies native fullscreen', async () => {
    Object.defineProperty(root, 'requestFullscreen', {
      configurable: true,
      value: vi.fn().mockRejectedValue(new Error('Fullscreen unavailable')),
    })
    render(<MobileFullscreenButton />)

    fireEvent.click(screen.getByRole('button', { name: '全屏' }))
    const exit = await screen.findByRole('button', { name: '退出专注' })
    expect(exit).toHaveAttribute('aria-pressed', 'true')
    expect(root).toHaveClass('mobile-focus-view')
    expect(screen.getByRole('status')).toHaveTextContent(/已进入专注视图/)

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(root).not.toHaveClass('mobile-focus-view')
    expect(screen.getByRole('button', { name: '全屏' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '全屏' }))
    fireEvent.click(await screen.findByRole('button', { name: '退出专注' }))
    expect(root).not.toHaveClass('mobile-focus-view')
  })

  it('accepts Escape as soon as the fallback control is visible, before passive effects flush', async () => {
    Object.defineProperty(root, 'requestFullscreen', {
      configurable: true, value: vi.fn().mockRejectedValue(new Error('Fullscreen unavailable')),
    })
    render(<MobileFullscreenButton />)
    const enter = screen.getByRole('button', { name: '全屏' })
    const exited = new Promise<boolean>(resolve => {
      const observer = new MutationObserver(() => {
        if (enter.getAttribute('aria-label') !== '退出专注') return
        observer.disconnect()
        fireEvent.keyDown(window, { key: 'Escape' })
        resolve(!root.classList.contains('mobile-focus-view'))
      })
      observer.observe(enter, { attributes: true, attributeFilter: ['aria-label'] })
    })
    fireEvent.click(enter)
    expect(await exited).toBe(true)
    expect(screen.getByRole('button', { name: '全屏' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('locks Android landscape and controls immersive fullscreen through ScreenControl', async () => {
    native.platform.mockReturnValue('capacitor-android')
    const initial = { orientation: 'portrait', mode: 'auto', immersive: false }
    const landscape = { orientation: 'landscape', mode: 'landscape', immersive: false }
    native.getState.mockResolvedValue(initial)
    native.setOrientation.mockResolvedValueOnce(landscape).mockResolvedValueOnce(initial)
    native.setImmersive
      .mockResolvedValueOnce({ ...landscape, immersive: true })
      .mockResolvedValueOnce(landscape)
      .mockResolvedValueOnce(initial)
    render(<MobileFullscreenButton />)

    fireEvent.click(screen.getByRole('button', { name: '横屏' }))
    expect(await screen.findByRole('button', { name: '竖屏' })).toBeInTheDocument()
    expect(native.setOrientation).toHaveBeenCalledWith({ mode: 'landscape' })
    expect(native.setImmersive).toHaveBeenCalledWith({ enabled: true })
    expect(root).toHaveClass('mobile-landscape-active', 'mobile-focus-view')

    fireEvent.click(screen.getByRole('button', { name: '退出全屏' }))
    await waitFor(() => expect(root).not.toHaveClass('mobile-focus-view'))
    expect(root).toHaveClass('mobile-landscape-active')
    expect(native.setImmersive).toHaveBeenLastCalledWith({ enabled: false })

    fireEvent.click(screen.getByRole('button', { name: '竖屏' }))
    expect(await screen.findByRole('button', { name: '横屏' })).toBeInTheDocument()
    expect(native.setOrientation).toHaveBeenLastCalledWith({ mode: 'auto' })
    expect(root).not.toHaveClass('mobile-landscape-active', 'mobile-focus-view')
  })

  it('requests browser fullscreen before locking landscape and releases both on exit', async () => {
    const lock = vi.fn().mockResolvedValue(undefined)
    const unlock = vi.fn()
    vi.stubGlobal('screen', { orientation: { lock, unlock } })
    let element: Element | null = null
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => element })
    const request = vi.fn(async () => { element = root })
    const exit = vi.fn(async () => { element = null })
    Object.defineProperty(root, 'requestFullscreen', { configurable: true, value: request })
    Object.defineProperty(document, 'exitFullscreen', { configurable: true, value: exit })
    render(<MobileFullscreenButton />)

    fireEvent.click(screen.getByRole('button', { name: '横屏' }))
    expect(await screen.findByRole('button', { name: '竖屏' })).toBeInTheDocument()
    expect(lock).toHaveBeenCalledWith('landscape')
    expect(request.mock.invocationCallOrder[0]).toBeLessThan(lock.mock.invocationCallOrder[0])
    fireEvent.click(screen.getByRole('button', { name: '竖屏' }))
    await waitFor(() => expect(exit).toHaveBeenCalledOnce())
    expect(unlock).toHaveBeenCalledOnce()
  })

  it('explains manual rotation when the browser blocks orientation lock', async () => {
    vi.stubGlobal('screen', { orientation: { lock: vi.fn().mockRejectedValue(new Error('Denied')) } })
    Object.defineProperty(root, 'requestFullscreen', { configurable: true, value: vi.fn().mockResolvedValue(undefined) })
    render(<MobileFullscreenButton />)

    fireEvent.click(screen.getByRole('button', { name: '横屏' }))
    expect(await screen.findByRole('status')).toHaveTextContent(
      '浏览器未允许自动锁横屏，请关闭系统竖屏锁定并横置手机；Android 客户端支持一键横屏。',
    )
    expect(native.setOrientation).not.toHaveBeenCalled()
    expect(root).not.toHaveClass('mobile-landscape-active')
  })

  it('follows physical rotation without calling the native orientation bridge', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false })))
    render(<MobileFullscreenButton />)
    expect(screen.getByRole('button', { name: '横屏' })).toBeInTheDocument()

    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
    fireEvent(window, new Event('orientationchange'))
    expect(screen.getByRole('button', { name: '竖屏' })).toBeInTheDocument()
    expect(native.setOrientation).not.toHaveBeenCalled()

    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false })))
    fireEvent(window, new Event('resize'))
    expect(screen.getByRole('button', { name: '横屏' })).toBeInTheDocument()
  })
})
