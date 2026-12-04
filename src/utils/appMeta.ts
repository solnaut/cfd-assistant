export const APP_NAME = 'CFD Assistant'
export const APP_VERSION = '0.1.1'
export const ANDROID_VERSION_CODE = 2
export const GITHUB_REPO = 'solnaut/cfd-assistant'
export const GITHUB_RELEASES_LATEST_URL = `https://github.com/${GITHUB_REPO}/releases/latest`
export const ANDROID_MANIFEST_ENDPOINTS = [
  {
    id: 'direct',
    label: 'GitHub 官方直连',
    manifestUrl: `https://github.com/${GITHUB_REPO}/releases/latest/download/android-latest.json`,
    mirrorPrefix: '',
  },
  {
    id: 'ghproxy',
    label: '国内镜像线路 1 (gh-proxy)',
    manifestUrl: `https://gh-proxy.com/https://github.com/${GITHUB_REPO}/releases/latest/download/android-latest.json`,
    mirrorPrefix: 'https://gh-proxy.com/',
  },
  {
    id: 'isteed',
    label: '国内镜像线路 2 (isteed)',
    manifestUrl: `https://cors.isteed.cc/https://github.com/${GITHUB_REPO}/releases/latest/download/android-latest.json`,
    mirrorPrefix: 'https://cors.isteed.cc/',
  },
] as const
