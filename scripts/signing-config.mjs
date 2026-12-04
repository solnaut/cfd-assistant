import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

export const DEFAULT_KEYSTORE_DIR =
  process.env.CFD_KEYSTORE_DIR || 'D:\\software\\DevTools\\keystores\\cfd-assistant'
export const DEFAULT_SIGNING_CONFIG_PATH =
  process.env.CFD_SIGNING_CONFIG || path.join(DEFAULT_KEYSTORE_DIR, 'signing.local.json')

export function loadSigningConfig() {
  let fileConfig = {}
  if (existsSync(DEFAULT_SIGNING_CONFIG_PATH)) {
    fileConfig = JSON.parse(readFileSync(DEFAULT_SIGNING_CONFIG_PATH, 'utf8'))
  }

  const tauriFile = fileConfig.tauri || {}
  const androidFile = fileConfig.android || {}

  const tauriPrivateKeyPath =
    process.env.TAURI_SIGNING_PRIVATE_KEY_PATH || tauriFile.privateKeyPath || ''
  let tauriPrivateKey = process.env.TAURI_SIGNING_PRIVATE_KEY || ''
  if (!tauriPrivateKey && tauriPrivateKeyPath && existsSync(tauriPrivateKeyPath)) {
    tauriPrivateKey = readFileSync(tauriPrivateKeyPath, 'utf8').trim()
  }

  const tauriPassword =
    process.env.TAURI_SIGNING_PRIVATE_KEY_PASSWORD ?? tauriFile.password ?? ''

  const android = {
    keystorePath: process.env.ANDROID_KEYSTORE_PATH || androidFile.keystorePath || '',
    keyAlias: process.env.ANDROID_KEY_ALIAS || androidFile.keyAlias || '',
    storePassword: process.env.ANDROID_STORE_PASSWORD ?? androidFile.storePassword ?? '',
    keyPassword:
      process.env.ANDROID_KEY_PASSWORD ??
      androidFile.keyPassword ??
      process.env.ANDROID_STORE_PASSWORD ??
      androidFile.storePassword ??
      '',
  }

  return {
    configPath: DEFAULT_SIGNING_CONFIG_PATH,
    tauri: {
      privateKeyPath: tauriPrivateKeyPath,
      publicKeyPath: tauriFile.publicKeyPath || '',
      privateKey: tauriPrivateKey,
      password: tauriPassword,
    },
    android,
  }
}
