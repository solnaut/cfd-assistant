import { useCallback, useEffect, useRef, useState } from 'react'
import { APP_VERSION, GITHUB_RELEASES_LATEST_URL } from '../utils/appMeta'
import {
  checkForAppUpdate,
  openExternalUrl,
  type AvailableAppUpdate,
  type DownloadProgress,
} from '../utils/appUpdater'
import { getAppRuntimePlatform } from '../utils/nativeRuntime'
import './AppUpdater.css'

interface AppUpdaterProps {
  hideCornerTrigger?: boolean
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function AppUpdater({ hideCornerTrigger = false }: AppUpdaterProps) {
  const platform = getAppRuntimePlatform()
  const isSupportedNative = platform === 'tauri' || platform === 'capacitor-android'

  const [checking, setChecking] = useState(false)
  const [availableUpdate, setAvailableUpdate] = useState<AvailableAppUpdate | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [installing, setInstalling] = useState(false)
  const [progress, setProgress] = useState<DownloadProgress | null>(null)
  const [installError, setInstallError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ tone: 'info' | 'warn'; text: string } | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const showToast = useCallback((tone: 'info' | 'warn', text: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
    }
    setToast({ tone, text })
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null)
      toastTimerRef.current = null
    }, 5200)
  }, [])

  const runCheck = useCallback(
    async (silent: boolean) => {
      if (!isSupportedNative || checking) return
      setChecking(true)
      setInstallError(null)
      try {
        const result = await checkForAppUpdate(platform)
        if (result.status === 'available') {
          setAvailableUpdate(result.update)
          setModalOpen(true)
          if (!silent) {
            setToast(null)
          }
          return
        }
        if (silent) return
        if (result.status === 'up-to-date') {
          showToast('info', `当前已是最新版本 v${result.currentVersion}`)
        } else if (result.status === 'error') {
          showToast(
            'warn',
            '暂时无法连接更新服务器，请检查网络或开启代理后重试，也可稍后再试。',
          )
        }
      } finally {
        setChecking(false)
      }
    },
    [checking, isSupportedNative, platform, showToast],
  )

  useEffect(() => {
    if (!isSupportedNative) return
    const timer = window.setTimeout(() => {
      void runCheck(true)
    }, 3000)
    return () => {
      window.clearTimeout(timer)
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
    // Only run once after mount for silent startup check.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSupportedNative])

  if (!isSupportedNative) {
    return null
  }

  async function handleDesktopInstall() {
    if (!availableUpdate || availableUpdate.kind !== 'tauri' || installing) return
    setInstalling(true)
    setInstallError(null)
    setProgress({
      downloadedBytes: 0,
      totalBytes: null,
      percent: null,
      stage: 'downloading',
    })
    try {
      await availableUpdate.install((next) => {
        setProgress(next)
      })
    } catch {
      setInstalling(false)
      setProgress(null)
      setInstallError('下载或安装更新失败，请检查网络（或开启代理后重试），也可前往发布页手动下载安装包。')
    }
  }

  const platformLabel = platform === 'tauri' ? '桌面版' : 'Android 版'

  return (
    <>
      {!hideCornerTrigger && (
        <div className="app-updater-corner" role="region" aria-label="应用版本与更新">
          {toast && (
            <div className={`app-updater-toast is-${toast.tone}`} role="status">
              {toast.text}
            </div>
          )}
          <button
            type="button"
            className={`app-updater-pill${availableUpdate ? ' has-update' : ''}`}
            disabled={checking}
            onClick={() => {
              if (availableUpdate && !checking) {
                setModalOpen(true)
              } else {
                void runCheck(false)
              }
            }}
            title={`CFD Assistant ${platformLabel} v${APP_VERSION}`}
          >
            <span className="app-updater-ver">v{APP_VERSION}</span>
            <span className="app-updater-sep" aria-hidden="true">·</span>
            <span>
              {checking
                ? '检查中...'
                : availableUpdate
                  ? `发现新版本 v${availableUpdate.version}`
                  : '检查更新'}
            </span>
          </button>
        </div>
      )}

      {modalOpen && availableUpdate && (
        <div
          className="app-updater-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-updater-title"
        >
          <div className="app-updater-card">
            <div className="app-updater-header">
              <div>
                <p className="app-updater-eyebrow">CFD Assistant · {platformLabel}更新</p>
                <h2 id="app-updater-title">发现新版本 v{availableUpdate.version}</h2>
              </div>
              <span className="app-updater-badge">
                v{availableUpdate.currentVersion} → v{availableUpdate.version}
              </span>
            </div>

            <div className="app-updater-notes">
              <div className="app-updater-notes-label">更新说明</div>
              <p>{availableUpdate.notes}</p>
            </div>

            {availableUpdate.kind === 'tauri' && progress && (
              <div className="app-updater-progress-box">
                <div className="app-updater-progress-meta">
                  <span>
                    {progress.stage === 'restarting'
                      ? '安装完成，正在重启应用...'
                      : progress.stage === 'installing'
                        ? '下载完成，正在准备安装...'
                        : '正在下载更新包...'}
                  </span>
                  <span>
                    {progress.percent !== null
                      ? `${progress.percent}%`
                      : formatBytes(progress.downloadedBytes)}
                    {progress.totalBytes
                      ? ` (${formatBytes(progress.downloadedBytes)} / ${formatBytes(progress.totalBytes)})`
                      : ''}
                  </span>
                </div>
                <div className="app-updater-progress-track">
                  <div
                    className={`app-updater-progress-bar${progress.percent === null ? ' is-indeterminate' : ''}`}
                    style={
                      progress.percent !== null ? { width: `${progress.percent}%` } : undefined
                    }
                  />
                </div>
              </div>
            )}

            {installError && (
              <div className="app-updater-error" role="alert">
                {installError}
              </div>
            )}

            {availableUpdate.kind === 'tauri' ? (
              <div className="app-updater-actions">
                <button
                  type="button"
                  className="app-updater-primary"
                  disabled={installing}
                  onClick={() => void handleDesktopInstall()}
                >
                  {installing ? '正在更新...' : '立即更新并重启'}
                </button>
                <button
                  type="button"
                  className="app-updater-secondary"
                  disabled={installing}
                  onClick={() => setModalOpen(false)}
                >
                  稍后
                </button>
                <button
                  type="button"
                  className="app-updater-link-btn"
                  disabled={installing}
                  onClick={() => void openExternalUrl(GITHUB_RELEASES_LATEST_URL)}
                >
                  发布页
                </button>
              </div>
            ) : (
              <div className="app-updater-android-actions">
                <a
                  className="app-updater-primary"
                  href={availableUpdate.primaryDownloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  一键下载新版 APK（{availableUpdate.primaryRouteLabel}）
                </a>
                <div className="app-updater-mirror-row">
                  {availableUpdate.downloadOptions.slice(1).map((option) => (
                    <a
                      key={option.url}
                      className="app-updater-mirror-link"
                      href={option.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      备用：{option.label}
                    </a>
                  ))}
                  <a
                    className="app-updater-mirror-link"
                    href={availableUpdate.releasePageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub 发布页
                  </a>
                </div>
                <div className="app-updater-actions">
                  <button
                    type="button"
                    className="app-updater-secondary"
                    onClick={() => setModalOpen(false)}
                  >
                    稍后
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
