import { CapacitorHttp } from '@capacitor/core'
import {
  ANDROID_MANIFEST_ENDPOINTS,
  ANDROID_VERSION_CODE,
  APP_VERSION,
  GITHUB_RELEASES_LATEST_URL,
} from './appMeta'
import { getAppRuntimePlatform, type AppRuntimePlatform } from './nativeRuntime'

export interface AndroidLatestManifest {
  version: string
  versionCode: number
  pubDate?: string
  notes?: string
  sha256?: string
  url: string
  mirrorUrls?: string[]
  releasePageUrl?: string
}

export interface AndroidDownloadOption {
  label: string
  url: string
  recommended?: boolean
}

export interface AvailableDesktopUpdate {
  kind: 'tauri'
  currentVersion: string
  version: string
  notes: string
  date?: string
  install: (onProgress?: (progress: DownloadProgress) => void) => Promise<void>
}

export interface AvailableAndroidUpdate {
  kind: 'android'
  currentVersion: string
  version: string
  versionCode: number
  notes: string
  date?: string
  sha256?: string
  primaryDownloadUrl: string
  primaryRouteLabel: string
  downloadOptions: AndroidDownloadOption[]
  releasePageUrl: string
}

export type AvailableAppUpdate = AvailableDesktopUpdate | AvailableAndroidUpdate

export interface DownloadProgress {
  downloadedBytes: number
  totalBytes: number | null
  percent: number | null
  stage: 'downloading' | 'installing' | 'restarting'
}

export type UpdateCheckResult =
  | { status: 'available'; update: AvailableAppUpdate }
  | { status: 'up-to-date'; currentVersion: string }
  | { status: 'error'; message: string; isNetworkError: boolean }
  | { status: 'unsupported' }

export function compareSemver(a: string, b: string): number {
  const parse = (value: string) =>
    value
      .trim()
      .replace(/^v/i, '')
      .split('-')[0]
      .split('.')
      .map((part) => Number.parseInt(part, 10) || 0)

  const left = parse(a)
  const right = parse(b)
  const len = Math.max(left.length, right.length, 3)
  for (let i = 0; i < len; i += 1) {
    const l = left[i] ?? 0
    const r = right[i] ?? 0
    if (l > r) return 1
    if (l < r) return -1
  }
  return 0
}

export function isNewerAndroidRelease(
  manifest: Pick<AndroidLatestManifest, 'version' | 'versionCode'>,
  currentVersion = APP_VERSION,
  currentVersionCode = ANDROID_VERSION_CODE,
): boolean {
  const semverDiff = compareSemver(manifest.version, currentVersion)
  if (semverDiff > 0) return true
  if (semverDiff < 0) return false
  return Number(manifest.versionCode) > currentVersionCode
}

function normalizeAndroidManifest(raw: unknown): AndroidLatestManifest | null {
  let parsed = raw
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw)
    } catch {
      return null
    }
  }
  if (!parsed || typeof parsed !== 'object') return null
  const record = parsed as Record<string, unknown>
  if (typeof record.version !== 'string' || !record.version.trim()) return null
  if (typeof record.url !== 'string' || !record.url.trim()) return null
  const versionCode = Number(record.versionCode ?? 0)
  return {
    version: record.version.trim(),
    versionCode: Number.isFinite(versionCode) ? versionCode : 0,
    pubDate: typeof record.pubDate === 'string' ? record.pubDate : undefined,
    notes: typeof record.notes === 'string' ? record.notes : '',
    sha256: typeof record.sha256 === 'string' ? record.sha256 : undefined,
    url: record.url.trim(),
    mirrorUrls: Array.isArray(record.mirrorUrls)
      ? record.mirrorUrls.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      : [],
    releasePageUrl:
      typeof record.releasePageUrl === 'string' && record.releasePageUrl.trim()
        ? record.releasePageUrl.trim()
        : GITHUB_RELEASES_LATEST_URL,
  }
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 8000): Promise<unknown> {
  try {
    const response = await CapacitorHttp.get({
      url,
      headers: { Accept: 'application/json' },
      connectTimeout: timeoutMs,
      readTimeout: timeoutMs,
    })
    if (response.status >= 200 && response.status < 300) {
      return response.data
    }
    throw new Error(`HTTP ${response.status}`)
  } catch (nativeError) {
    if (typeof fetch !== 'function') {
      throw nativeError
    }
    const controller = new AbortController()
    const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs)
    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal,
      })
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`, { cause: nativeError })
      }
      return await response.json()
    } finally {
      globalThis.clearTimeout(timer)
    }
  }
}

function pickAndroidDownloadOptions(
  manifest: AndroidLatestManifest,
  matchedEndpointId: (typeof ANDROID_MANIFEST_ENDPOINTS)[number]['id'],
): { primaryUrl: string; primaryLabel: string; options: AndroidDownloadOption[] } {
  const mirrors = manifest.mirrorUrls ?? []
  const ghProxyUrl =
    mirrors.find((item) => item.includes('gh-proxy.com')) ?? `https://gh-proxy.com/${manifest.url}`
  const isTeedUrl =
    mirrors.find((item) => item.includes('cors.isteed.cc')) ?? `https://cors.isteed.cc/${manifest.url}`

  const candidates: Array<{ id: string; label: string; url: string }> = [
    { id: 'direct', label: 'GitHub 官方直连', url: manifest.url },
    { id: 'ghproxy', label: '国内镜像线路 1 (gh-proxy)', url: ghProxyUrl },
    { id: 'isteed', label: '国内镜像线路 2 (isteed)', url: isTeedUrl },
  ]

  const ordered = [
    ...candidates.filter((item) => item.id === matchedEndpointId),
    ...candidates.filter((item) => item.id !== matchedEndpointId),
  ]

  const seen = new Set<string>()
  const options: AndroidDownloadOption[] = []
  for (const item of ordered) {
    if (seen.has(item.url)) continue
    seen.add(item.url)
    options.push({
      label: item.label,
      url: item.url,
      recommended: options.length === 0,
    })
  }

  return {
    primaryUrl: options[0]?.url ?? manifest.url,
    primaryLabel: options[0]?.label ?? 'GitHub 官方直连',
    options,
  }
}

async function checkTauriUpdate(): Promise<UpdateCheckResult> {
  try {
    const [{ check }, { relaunch }] = await Promise.all([
      import('@tauri-apps/plugin-updater'),
      import('@tauri-apps/plugin-process'),
    ])
    const update = await check({ timeout: 8000 })
    if (!update) {
      return { status: 'up-to-date', currentVersion: APP_VERSION }
    }
    return {
      status: 'available',
      update: {
        kind: 'tauri',
        currentVersion: update.currentVersion || APP_VERSION,
        version: update.version,
        notes: update.body?.trim() || '包含性能优化与功能更新。',
        date: update.date,
        install: async (onProgress) => {
          let downloadedBytes = 0
          let totalBytes: number | null = null
          await update.downloadAndInstall((event) => {
            if (event.event === 'Started') {
              totalBytes = event.data.contentLength ?? null
              onProgress?.({
                downloadedBytes: 0,
                totalBytes,
                percent: totalBytes ? 0 : null,
                stage: 'downloading',
              })
            } else if (event.event === 'Progress') {
              downloadedBytes += event.data.chunkLength
              const percent =
                totalBytes && totalBytes > 0
                  ? Math.min(100, Math.round((downloadedBytes / totalBytes) * 100))
                  : null
              onProgress?.({
                downloadedBytes,
                totalBytes,
                percent,
                stage: 'downloading',
              })
            } else if (event.event === 'Finished') {
              onProgress?.({
                downloadedBytes,
                totalBytes,
                percent: 100,
                stage: 'installing',
              })
            }
          })
          onProgress?.({
            downloadedBytes,
            totalBytes,
            percent: 100,
            stage: 'restarting',
          })
          await relaunch()
        },
      },
    }
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    return {
      status: 'error',
      message: detail || '检查更新失败',
      isNetworkError: true,
    }
  }
}

async function checkAndroidUpdate(): Promise<UpdateCheckResult> {
  let lastError = ''
  for (const endpoint of ANDROID_MANIFEST_ENDPOINTS) {
    try {
      const data = await fetchJsonWithTimeout(endpoint.manifestUrl, 8000)
      const manifest = normalizeAndroidManifest(data)
      if (!manifest) {
        lastError = '更新清单格式无效'
        continue
      }
      if (!isNewerAndroidRelease(manifest)) {
        return { status: 'up-to-date', currentVersion: APP_VERSION }
      }
      const { primaryUrl, primaryLabel, options } = pickAndroidDownloadOptions(
        manifest,
        endpoint.id,
      )
      return {
        status: 'available',
        update: {
          kind: 'android',
          currentVersion: APP_VERSION,
          version: manifest.version,
          versionCode: manifest.versionCode,
          notes: manifest.notes?.trim() || '包含性能优化与功能更新。',
          date: manifest.pubDate,
          sha256: manifest.sha256,
          primaryDownloadUrl: primaryUrl,
          primaryRouteLabel: primaryLabel,
          downloadOptions: options,
          releasePageUrl: manifest.releasePageUrl ?? GITHUB_RELEASES_LATEST_URL,
        },
      }
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error)
    }
  }

  return {
    status: 'error',
    message: lastError || '所有更新线路均暂时不可达',
    isNetworkError: true,
  }
}

export async function checkForAppUpdate(
  platform: AppRuntimePlatform = getAppRuntimePlatform(),
): Promise<UpdateCheckResult> {
  if (platform === 'tauri') {
    return checkTauriUpdate()
  }
  if (platform === 'capacitor-android') {
    return checkAndroidUpdate()
  }
  return { status: 'unsupported' }
}

export async function openExternalUrl(url: string): Promise<void> {
  if (getAppRuntimePlatform() === 'tauri') {
    try {
      const { openUrl } = await import('@tauri-apps/plugin-opener')
      await openUrl(url)
      return
    } catch {
      // Fallback to window.open below.
    }
  }
  window.open(url, '_blank', 'noopener,noreferrer')
}
