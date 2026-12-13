import { useEffect, useLayoutEffect, useState } from 'react'
import {
  getNativeScreenState,
  isAndroidAppRuntime,
  isLandscapeViewport,
  setNativeImmersive,
  setNativeOrientation,
  type NativeScreenState,
} from '../utils/nativeScreen'

const focusViewClass = 'mobile-focus-view'
const landscapeClass = 'mobile-landscape-active'

type WebkitDocument = Document & {
  webkitFullscreenElement?: Element | null
  webkitExitFullscreen?: () => Promise<void> | void
}

type WebkitElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void
}

type LockableOrientation = ScreenOrientation & { lock?: (mode: 'landscape') => Promise<void> }

function getFullscreenElement(): Element | null {
  const doc = document as WebkitDocument
  return document.fullscreenElement ?? doc.webkitFullscreenElement ?? null
}

async function requestRootFullscreen(root: WebkitElement): Promise<void> {
  if (typeof root.requestFullscreen === 'function') {
    await root.requestFullscreen()
    return
  }
  if (typeof root.webkitRequestFullscreen === 'function') {
    await root.webkitRequestFullscreen()
  }
}

async function exitDocFullscreen(): Promise<void> {
  const doc = document as WebkitDocument
  if (typeof document.exitFullscreen === 'function') {
    await document.exitFullscreen()
    return
  }
  if (typeof doc.webkitExitFullscreen === 'function') {
    await doc.webkitExitFullscreen()
  }
}

function FullscreenIcon({ active }: { active: boolean }) {
  if (active) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M6 2.5V6H2.5M10 2.5V6h3.5M6 13.5V10H2.5M10 13.5V10h3.5" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M2.5 6V2.5H6M13.5 6V2.5H10M2.5 10v3.5H6M13.5 10v3.5H10" />
    </svg>
  )
}

export function MobileFullscreenButton() {
  const android = isAndroidAppRuntime()
  const root = document.documentElement as WebkitElement
  const [fullscreen, setFullscreen] = useState(() => Boolean(getFullscreenElement()))
  const [focusView, setFocusView] = useState(() => root.classList.contains(focusViewClass))
  const [viewportLandscape, setViewportLandscape] = useState(isLandscapeViewport)
  const [landscapeLocked, setLandscapeLocked] = useState(() => root.classList.contains(landscapeClass))
  const [nativeState, setNativeState] = useState<NativeScreenState | null>(null)
  const [busy, setBusy] = useState(false)
  const [hint, setHint] = useState('')
  const immersive = nativeState?.immersive ?? focusView
  const landscape = (nativeState ? nativeState.mode === 'landscape' : landscapeLocked) || viewportLandscape

  useEffect(() => {
    if (android) return
    function syncFullscreen() {
      const active = Boolean(getFullscreenElement())
      setFullscreen(active)
      if (!active) {
        root.classList.remove(landscapeClass)
        setLandscapeLocked(false)
        setHint('')
      }
    }

    document.addEventListener('fullscreenchange', syncFullscreen)
    document.addEventListener('webkitfullscreenchange', syncFullscreen)
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen)
      document.removeEventListener('webkitfullscreenchange', syncFullscreen)
    }
  }, [android, root])

  useEffect(() => {
    function syncOrientation() {
      setViewportLandscape(isLandscapeViewport())
    }

    window.addEventListener('orientationchange', syncOrientation)
    window.addEventListener('resize', syncOrientation)
    return () => {
      window.removeEventListener('orientationchange', syncOrientation)
      window.removeEventListener('resize', syncOrientation)
    }
  }, [])

  useEffect(() => {
    if (!android) return
    let active = true
    void getNativeScreenState().then(state => {
      if (active && state) setNativeState(current => current ?? state)
    }).catch(() => undefined)
    return () => { active = false }
  }, [android])

  useEffect(() => {
    if (!nativeState) return
    root.classList.toggle(landscapeClass, nativeState.mode === 'landscape')
    root.classList.toggle(focusViewClass, nativeState.immersive)
  }, [nativeState, root])

  // Escape must work from the first frame in which the focus-mode control is visible.
  useLayoutEffect(() => {
    if (android || !focusView) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      root.classList.remove(focusViewClass)
      setFocusView(false)
      setHint('')
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [android, focusView, root])

  async function updateAndroidScreen(nextImmersive: boolean, mode?: 'landscape' | 'auto') {
    setBusy(true)
    setHint('')
    try {
      if (mode) setNativeState(await setNativeOrientation(mode))
      setNativeState(await setNativeImmersive(nextImmersive))
    } catch {
      setHint('暂时无法切换屏幕模式，请重试。')
    } finally {
      setBusy(false)
    }
  }

  async function toggleLandscape() {
    if (android) {
      await updateAndroidScreen(!landscape, landscape ? 'auto' : 'landscape')
      return
    }

    const orientation = window.screen.orientation as LockableOrientation | undefined
    setHint('')
    setBusy(true)
    try {
      if (landscape) {
        orientation?.unlock?.()
        root.classList.remove(landscapeClass)
        setLandscapeLocked(false)
        if (getFullscreenElement()) await exitDocFullscreen()
        setFullscreen(Boolean(getFullscreenElement()))
        return
      }

      if (!getFullscreenElement()) {
        await requestRootFullscreen(root).catch(() => undefined)
        setFullscreen(Boolean(getFullscreenElement()))
      }
      if (!orientation?.lock) throw new Error('Orientation lock unavailable')
      await orientation.lock('landscape')
      root.classList.add(landscapeClass)
      setLandscapeLocked(true)
    } catch {
      setHint(landscape
        ? '请通过浏览器的退出全屏操作返回。'
        : '浏览器未允许自动锁横屏，请关闭系统竖屏锁定并横置手机；Android 客户端支持一键横屏。')
    } finally {
      setBusy(false)
    }
  }

  async function toggle() {
    if (android) {
      await updateAndroidScreen(!immersive)
      return
    }

    if (getFullscreenElement()) {
      try {
        await exitDocFullscreen()
      } catch {
        setHint('请通过浏览器的退出全屏操作返回。')
      }
      return
    }

    if (focusView) {
      root.classList.remove(focusViewClass)
      setFocusView(false)
      setHint('')
      return
    }

    if (typeof root.requestFullscreen === 'function' || typeof root.webkitRequestFullscreen === 'function') {
      try {
        await requestRootFullscreen(root)
      } catch {
        // Some browsers or embedded frames restrict native fullscreen and fall back to focus view.
      }

      if (getFullscreenElement()) {
        const orientation = window.screen.orientation as LockableOrientation | undefined
        if (orientation?.type?.startsWith('portrait')) {
          await orientation.lock?.('landscape').catch(() => {
            // Manual rotation remains available.
          })
        }
        return
      }
    }

    root.classList.add(focusViewClass)
    setFocusView(true)
    const isCoarsePointer =
      typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches
    setHint(
      isCoarsePointer
        ? '已进入专注视图，可横置手机扩大工作区。'
        : '已进入专注视图，按 Esc 键或点击“退出专注”返回。',
    )
  }

  const isFullscreen = android ? immersive : fullscreen
  const active = isFullscreen || (!android && focusView)
  const fullscreenLabel = isFullscreen ? '退出全屏' : active ? '退出专注' : '全屏'
  const rotateLabel = landscape ? '竖屏' : '横屏'

  return (
    <div className="mobile-screen-controls" data-android={android || undefined} lang="zh-CN">
      <button
        type="button"
        className="mobile-rotate-btn"
        aria-pressed={landscape}
        disabled={busy}
        onClick={() => void toggleLandscape()}
      >
        {rotateLabel}
      </button>
      <button
        type="button"
        aria-pressed={active}
        aria-label={fullscreenLabel}
        disabled={busy}
        onClick={() => void toggle()}
      >
        <FullscreenIcon active={active} />
        <span>{fullscreenLabel}</span>
      </button>
      {hint && (
        <span className="mobile-screen-hint" role="status">
          {hint}
        </span>
      )}
    </div>
  )
}
