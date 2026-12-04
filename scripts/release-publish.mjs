import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildAndroid, sha256File } from './build-android.mjs'
import { buildDesktop } from './build-desktop.mjs'

const rootDir = fileURLToPath(new URL('../', import.meta.url))
const releaseAppsDir = path.join(rootDir, 'release', 'apps')
const GITHUB_REPO = 'solnaut/cfd-assistant'

function parseArgs(argv) {
  const result = {
    version: '',
    versionCode: null,
    notes: '',
    skipBuild: false,
    noUpload: false,
    offlineGradle: false,
  }
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i]
    if (token === '--version' && argv[i + 1]) {
      result.version = argv[++i].replace(/^v/i, '').trim()
    } else if (token === '--version-code' && argv[i + 1]) {
      result.versionCode = Number.parseInt(argv[++i], 10)
    } else if (token === '--notes' && argv[i + 1]) {
      result.notes = argv[++i]
    } else if (token === '--skip-build') {
      result.skipBuild = true
    } else if (token === '--no-upload') {
      result.noUpload = true
    } else if (token === '--offline') {
      result.offlineGradle = true
    }
  }
  return result
}

function readAndroidVersionCode() {
  const gradlePath = path.join(rootDir, 'android', 'app', 'build.gradle')
  const text = readFileSync(gradlePath, 'utf8')
  const match = text.match(/versionCode\s+(\d+)/)
  if (!match) {
    throw new Error(`Unable to find versionCode in ${gradlePath}`)
  }
  return Number.parseInt(match[1], 10)
}

function syncProjectVersion(newVersion, newVersionCode) {
  // 1. package.json
  const pkgPath = path.join(rootDir, 'package.json')
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
  pkg.version = newVersion
  writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8')

  // 2. src/utils/appMeta.ts
  const metaPath = path.join(rootDir, 'src', 'utils', 'appMeta.ts')
  let metaText = readFileSync(metaPath, 'utf8')
  metaText = metaText.replace(
    /export const APP_VERSION = '[^']+'/,
    `export const APP_VERSION = '${newVersion}'`,
  )
  metaText = metaText.replace(
    /export const ANDROID_VERSION_CODE = \d+/,
    `export const ANDROID_VERSION_CODE = ${newVersionCode}`,
  )
  writeFileSync(metaPath, metaText, 'utf8')

  // 3. src-tauri/tauri.conf.json
  const tauriConfPath = path.join(rootDir, 'src-tauri', 'tauri.conf.json')
  const tauriConf = JSON.parse(readFileSync(tauriConfPath, 'utf8'))
  tauriConf.version = newVersion
  writeFileSync(tauriConfPath, `${JSON.stringify(tauriConf, null, 2)}\n`, 'utf8')

  // 4. src-tauri/Cargo.toml
  const cargoPath = path.join(rootDir, 'src-tauri', 'Cargo.toml')
  let cargoText = readFileSync(cargoPath, 'utf8')
  cargoText = cargoText.replace(
    /(\[package\][\s\S]*?\r?\nversion\s*=\s*")[^"]+(")/,
    `$1${newVersion}$2`,
  )
  writeFileSync(cargoPath, cargoText, 'utf8')

  // 5. android/app/build.gradle
  const gradlePath = path.join(rootDir, 'android', 'app', 'build.gradle')
  let gradleText = readFileSync(gradlePath, 'utf8')
  gradleText = gradleText.replace(/versionCode\s+\d+/, `versionCode ${newVersionCode}`)
  gradleText = gradleText.replace(/versionName\s+"[^"]+"/, `versionName "${newVersion}"`)
  writeFileSync(gradlePath, gradleText, 'utf8')

  console.log(`[release-publish] Synced version -> ${newVersion} (versionCode: ${newVersionCode})`)
}

function generateManifests({ version, versionCode, notes, nsisName, nsisSigPath, apkName, apkSha256 }) {
  const pubDate = new Date().toISOString()
  const signature = readFileSync(nsisSigPath, 'utf8').trim()
  const tag = `v${version}`
  const baseDownload = `https://github.com/${GITHUB_REPO}/releases/download/${tag}`
  const nsisUrl = `${baseDownload}/${nsisName}`
  const apkUrl = `${baseDownload}/${apkName}`

  const makeTauriManifest = (urlPrefix = '') => ({
    version,
    notes,
    pub_date: pubDate,
    platforms: {
      'windows-x86_64': {
        signature,
        url: `${urlPrefix}${nsisUrl}`,
      },
    },
  })

  const latestJson = makeTauriManifest('')
  const latestGhProxyJson = makeTauriManifest('https://gh-proxy.com/')
  const latestIsteedJson = makeTauriManifest('https://cors.isteed.cc/')
  const androidLatestJson = {
    version,
    versionCode,
    pubDate,
    notes,
    sha256: apkSha256,
    url: apkUrl,
    mirrorUrls: [
      `https://gh-proxy.com/${apkUrl}`,
      `https://cors.isteed.cc/${apkUrl}`,
    ],
    releasePageUrl: `https://github.com/${GITHUB_REPO}/releases/tag/${tag}`,
  }

  mkdirSync(releaseAppsDir, { recursive: true })
  const files = {
    'latest.json': latestJson,
    'latest-ghproxy.json': latestGhProxyJson,
    'latest-isteed.json': latestIsteedJson,
    'android-latest.json': androidLatestJson,
  }

  const writtenPaths = []
  for (const [name, payload] of Object.entries(files)) {
    const outPath = path.join(releaseAppsDir, name)
    writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
    writtenPaths.push(outPath)
  }

  // Validate filenames referenced in JSON match actual artifacts in release/apps/
  for (const [name, payload] of Object.entries(files)) {
    const urls =
      name === 'android-latest.json'
        ? [payload.url, ...payload.mirrorUrls]
        : [payload.platforms['windows-x86_64'].url]
    for (const url of urls) {
      const fileName = url.split('/').pop()
      const expectedPath = path.join(releaseAppsDir, fileName)
      if (!existsSync(expectedPath)) {
        throw new Error(`Manifest ${name} references missing file ${fileName} (${url})`)
      }
    }
  }

  console.log('[release-publish] Generated and validated 4 update manifests in release/apps/:')
  for (const p of writtenPaths) {
    console.log(`  - ${path.basename(p)} (${statSync(p).size.toLocaleString()} bytes)`)
  }
  return writtenPaths
}

function publishGitHubRelease({ version, notes, assets }) {
  const tag = `v${version}`
  const title = `CFD Assistant ${tag}`
  let exists = false
  try {
    execFileSync('gh', ['release', 'view', tag, '--repo', GITHUB_REPO], {
      cwd: rootDir,
      stdio: 'ignore',
    })
    exists = true
  } catch {
    exists = false
  }

  if (exists) {
    console.log(`[release-publish] Updating existing GitHub Release ${tag}...`)
    execFileSync(
      'gh',
      ['release', 'edit', tag, '--repo', GITHUB_REPO, '--title', title, '--notes', notes, '--latest'],
      { cwd: rootDir, stdio: 'inherit' },
    )
    execFileSync(
      'gh',
      ['release', 'upload', tag, '--repo', GITHUB_REPO, '--clobber', ...assets],
      { cwd: rootDir, stdio: 'inherit' },
    )
  } else {
    console.log(`[release-publish] Creating GitHub Release ${tag}...`)
    execFileSync(
      'gh',
      [
        'release',
        'create',
        tag,
        ...assets,
        '--repo',
        GITHUB_REPO,
        '--title',
        title,
        '--notes',
        notes,
        '--latest',
      ],
      { cwd: rootDir, stdio: 'inherit' },
    )
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2))
  const pkg = JSON.parse(readFileSync(path.join(rootDir, 'package.json'), 'utf8'))
  const currentVersion = pkg.version
  const currentVersionCode = readAndroidVersionCode()

  const targetVersion = args.version || currentVersion
  const targetVersionCode =
    args.versionCode !== null && Number.isFinite(args.versionCode)
      ? args.versionCode
      : args.version && args.version !== currentVersion
        ? currentVersionCode + 1
        : currentVersionCode

  if (args.version && (targetVersion !== currentVersion || targetVersionCode !== currentVersionCode)) {
    syncProjectVersion(targetVersion, targetVersionCode)
  }

  const releaseNotes =
    args.notes ||
    `CFD Assistant v${targetVersion} 正式发布：支持 Windows 桌面版（内置自动更新）与 Android 手机版（应用内检查更新），完整内置 9 大仿真教学工作台、CFD 工程工具箱、27 项参数计算器、公式库与热流体工程图解，可离线使用。`

  let desktopArtifacts
  let androidArtifacts
  if (args.skipBuild) {
    const nsisName = `CFD-Assistant_${targetVersion}_x64-setup.exe`
    const nsisSigName = `${nsisName}.sig`
    const msiName = `CFD-Assistant_${targetVersion}_x64_en-US.msi`
    const apkName = `CFD-Assistant_${targetVersion}_android-release.apk`
    const nsisPath = path.join(releaseAppsDir, nsisName)
    const nsisSigPath = path.join(releaseAppsDir, nsisSigName)
    const msiPath = path.join(releaseAppsDir, msiName)
    const apkPath = path.join(releaseAppsDir, apkName)
    for (const f of [nsisPath, nsisSigPath, msiPath, apkPath]) {
      if (!existsSync(f)) {
        throw new Error(`--skip-build requested, but artifact is missing: ${f}`)
      }
    }
    desktopArtifacts = { version: targetVersion, nsisPath, nsisName, nsisSigPath, nsisSigName, msiPath, msiName }
    androidArtifacts = { version: targetVersion, apkPath, apkName, sha256: sha256File(apkPath) }
  } else {
    desktopArtifacts = buildDesktop()
    androidArtifacts = buildAndroid({ skipWebBuild: true, offline: args.offlineGradle })
  }

  const manifestPaths = generateManifests({
    version: targetVersion,
    versionCode: targetVersionCode,
    notes: releaseNotes,
    nsisName: desktopArtifacts.nsisName,
    nsisSigPath: desktopArtifacts.nsisSigPath,
    apkName: androidArtifacts.apkName,
    apkSha256: androidArtifacts.sha256,
  })

  const allAssets = [
    desktopArtifacts.nsisPath,
    desktopArtifacts.nsisSigPath,
    desktopArtifacts.msiPath,
    androidArtifacts.apkPath,
    ...manifestPaths,
  ]

  if (args.noUpload) {
    console.log('[release-publish] --no-upload enabled; skipping GitHub Release publication.')
    return
  }

  publishGitHubRelease({
    version: targetVersion,
    notes: releaseNotes,
    assets: allAssets,
  })
  console.log(`[release-publish] Successfully published v${targetVersion} to https://github.com/${GITHUB_REPO}/releases/tag/v${targetVersion}`)
}

main()
