import { execFileSync } from 'node:child_process'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  symlinkSync,
} from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadSigningConfig } from './signing-config.mjs'

const rootDir = fileURLToPath(new URL('../', import.meta.url))
const tauriDir = path.join(rootDir, 'src-tauri')
const tauriCacheDir = process.env.TAURI_CACHE_DIR || 'D:\\software\\DevTools\\tauri-cache'
const releaseAppsDir = path.join(rootDir, 'release', 'apps')

function runCommand(command, args, cwd, env = process.env) {
  if (process.platform === 'win32' && (command.endsWith('.cmd') || command.endsWith('.bat'))) {
    execFileSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', command, ...args], {
      cwd,
      env,
      stdio: 'inherit',
    })
    return
  }
  execFileSync(command, args, { cwd, env, stdio: 'inherit' })
}

function ensureTauriToolsCacheLink() {
  if (!existsSync(tauriCacheDir)) {
    console.log(`[build-desktop] Local tauri-cache not found at ${tauriCacheDir}; Tauri will download tools if needed.`)
    return
  }
  const targetDir = path.join(tauriDir, 'target')
  mkdirSync(targetDir, { recursive: true })
  const localToolsDir = path.join(targetDir, '.tauri')
  if (!existsSync(localToolsDir)) {
    symlinkSync(tauriCacheDir, localToolsDir, 'junction')
    console.log(`[build-desktop] Linked ${localToolsDir} -> ${tauriCacheDir}`)
  }
}

function findSingleFile(dir, predicate, label) {
  if (!existsSync(dir)) {
    throw new Error(`Missing output directory for ${label}: ${dir}`)
  }
  const matches = readdirSync(dir)
    .filter(predicate)
    .map((name) => path.join(dir, name))
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)
  if (matches.length === 0) {
    throw new Error(`No ${label} artifact found in ${dir}`)
  }
  return matches[0]
}

export function buildDesktop() {
  const pkg = JSON.parse(readFileSync(path.join(rootDir, 'package.json'), 'utf8'))
  const version = pkg.version
  const signing = loadSigningConfig()

  if (!signing.tauri.privateKey) {
    throw new Error(
      `Missing Tauri updater signing key. Expected in ${signing.configPath} or TAURI_SIGNING_PRIVATE_KEY env var.`,
    )
  }

  ensureTauriToolsCacheLink()

  const rustupHome = process.env.RUSTUP_HOME || 'D:\\software\\DevTools\\rustup'
  const cargoHome = process.env.CARGO_HOME || 'D:\\software\\DevTools\\cargo'
  const cargoBin = path.join(cargoHome, 'bin')
  const extraPath = existsSync(cargoBin) ? `${cargoBin}${path.delimiter}` : ''

  const env = {
    ...process.env,
    RUSTUP_HOME: existsSync(rustupHome) ? rustupHome : process.env.RUSTUP_HOME,
    CARGO_HOME: existsSync(cargoHome) ? cargoHome : process.env.CARGO_HOME,
    PATH: `${extraPath}${process.env.PATH || ''}`,
    VITE_NATIVE_APP: '1',
    TAURI_SIGNING_PRIVATE_KEY: signing.tauri.privateKey,
    TAURI_SIGNING_PRIVATE_KEY_PASSWORD: signing.tauri.password || '',
  }

  const npxBin = process.platform === 'win32' ? 'npx.cmd' : 'npx'
  console.log(`[build-desktop] Building CFD Assistant v${version} (Windows NSIS + MSI + Updater artifacts)...`)
  runCommand(npxBin, ['--no-install', 'tauri', 'build', '--ci'], rootDir, env)

  const nsisDir = path.join(tauriDir, 'target', 'release', 'bundle', 'nsis')
  const msiDir = path.join(tauriDir, 'target', 'release', 'bundle', 'msi')

  const rawNsisExe = findSingleFile(nsisDir, (f) => f.endsWith('-setup.exe'), 'NSIS installer')
  const rawNsisSig = `${rawNsisExe}.sig`
  if (!existsSync(rawNsisSig)) {
    throw new Error(`Missing Tauri updater signature file: ${rawNsisSig}`)
  }
  const rawMsi = findSingleFile(msiDir, (f) => f.endsWith('.msi'), 'WiX MSI installer')

  mkdirSync(releaseAppsDir, { recursive: true })
  const nsisName = `CFD-Assistant_${version}_x64-setup.exe`
  const nsisSigName = `${nsisName}.sig`
  const msiName = `CFD-Assistant_${version}_x64_en-US.msi`

  const nsisOut = path.join(releaseAppsDir, nsisName)
  const nsisSigOut = path.join(releaseAppsDir, nsisSigName)
  const msiOut = path.join(releaseAppsDir, msiName)

  copyFileSync(rawNsisExe, nsisOut)
  copyFileSync(rawNsisSig, nsisSigOut)
  copyFileSync(rawMsi, msiOut)

  console.log('[build-desktop] Desktop artifacts copied to release/apps/:')
  console.log(`  - ${nsisName} (${statSync(nsisOut).size.toLocaleString()} bytes)`)
  console.log(`  - ${nsisSigName} (${statSync(nsisSigOut).size.toLocaleString()} bytes)`)
  console.log(`  - ${msiName} (${statSync(msiOut).size.toLocaleString()} bytes)`)

  return {
    version,
    nsisPath: nsisOut,
    nsisName,
    nsisSigPath: nsisSigOut,
    nsisSigName,
    msiPath: msiOut,
    msiName,
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildDesktop()
}
