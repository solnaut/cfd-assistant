import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildNativeWeb } from './build-native-web.mjs'
import { loadSigningConfig } from './signing-config.mjs'

const rootDir = fileURLToPath(new URL('../', import.meta.url))
const androidDir = path.join(rootDir, 'android')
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

function getGradleProxyArgs() {
  const args = []
  const parseProxy = (raw, scheme) => {
    if (!raw) return
    try {
      const parsed = new URL(raw.includes('://') ? raw : `http://${raw}`)
      if (parsed.hostname && parsed.port) {
        args.push(`-D${scheme}.proxyHost=${parsed.hostname}`, `-D${scheme}.proxyPort=${parsed.port}`)
      }
    } catch {
      // Ignore malformed proxy env vars.
    }
  }
  parseProxy(process.env.HTTP_PROXY || process.env.http_proxy, 'http')
  parseProxy(process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY, 'https')
  return args
}

function resolveAndroidBuildToolsDir(androidHome) {
  const buildToolsRoot = path.join(androidHome, 'build-tools')
  if (!existsSync(buildToolsRoot)) {
    throw new Error(`Android build-tools directory not found: ${buildToolsRoot}`)
  }
  const versions = readdirSync(buildToolsRoot).sort((a, b) =>
    b.localeCompare(a, undefined, { numeric: true }),
  )
  for (const ver of versions) {
    const dir = path.join(buildToolsRoot, ver)
    const zipalign = path.join(dir, process.platform === 'win32' ? 'zipalign.exe' : 'zipalign')
    if (existsSync(zipalign)) {
      return dir
    }
  }
  throw new Error(`No valid zipalign/apksigner found under ${buildToolsRoot}`)
}

export function sha256File(filePath) {
  const hash = createHash('sha256')
  hash.update(readFileSync(filePath))
  return hash.digest('hex')
}

export function buildAndroid(options = {}) {
  const pkg = JSON.parse(readFileSync(path.join(rootDir, 'package.json'), 'utf8'))
  const version = pkg.version
  const signing = loadSigningConfig()

  if (!signing.android.keystorePath || !existsSync(signing.android.keystorePath)) {
    throw new Error(
      `Missing Android release keystore. Expected in ${signing.configPath} or ANDROID_KEYSTORE_PATH.`,
    )
  }
  if (!signing.android.keyAlias || !signing.android.storePassword) {
    throw new Error('Android signing configuration is missing keyAlias or storePassword.')
  }

  const javaHome = process.env.JAVA_HOME || 'D:\\software\\DevTools\\jdk-21'
  const androidHome =
    process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || 'D:\\software\\DevTools\\android-sdk'
  const gradleUserHome = process.env.GRADLE_USER_HOME || 'D:\\software\\DevTools\\gradle-home'
  const androidUserHome = process.env.ANDROID_USER_HOME || 'D:\\software\\DevTools\\android-user-home'

  const env = {
    ...process.env,
    JAVA_HOME: javaHome,
    ANDROID_HOME: androidHome,
    ANDROID_SDK_ROOT: androidHome,
    GRADLE_USER_HOME: gradleUserHome,
    ANDROID_USER_HOME: androidUserHome,
    PATH: `${path.join(javaHome, 'bin')}${path.delimiter}${process.env.PATH || ''}`,
  }

  if (!options.skipWebBuild) {
    buildNativeWeb()
  }

  const npxBin = process.platform === 'win32' ? 'npx.cmd' : 'npx'
  console.log('[build-android] Syncing web assets into Capacitor Android project...')
  runCommand(npxBin, ['--no-install', 'cap', 'sync', 'android'], rootDir, env)

  const gradlew = process.platform === 'win32' ? path.join(androidDir, 'gradlew.bat') : './gradlew'
  const gradleArgs = ['--no-daemon', 'assembleRelease']
  if (options.offline) {
    gradleArgs.push('--offline')
  } else {
    gradleArgs.unshift(...getGradleProxyArgs())
  }

  console.log(`[build-android] Running Gradle assembleRelease (${options.offline ? 'offline' : 'online/cached'})...`)
  runCommand(gradlew, gradleArgs, androidDir, env)

  const apkReleaseDir = path.join(androidDir, 'app', 'build', 'outputs', 'apk', 'release')
  const unsignedApk = path.join(apkReleaseDir, 'app-release-unsigned.apk')
  if (!existsSync(unsignedApk)) {
    throw new Error(`Expected unsigned APK not found: ${unsignedApk}`)
  }

  const buildToolsDir = resolveAndroidBuildToolsDir(androidHome)
  const zipalignBin = path.join(buildToolsDir, process.platform === 'win32' ? 'zipalign.exe' : 'zipalign')
  const apksignerBin = path.join(buildToolsDir, process.platform === 'win32' ? 'apksigner.bat' : 'apksigner')

  const alignedApk = path.join(apkReleaseDir, 'app-release-aligned.apk')
  const apkName = `CFD-Assistant_${version}_android-release.apk`
  const signedLocalApk = path.join(apkReleaseDir, apkName)

  console.log('[build-android] Running zipalign (-P 16 -f 4)...')
  runCommand(zipalignBin, ['-P', '16', '-f', '4', unsignedApk, alignedApk], androidDir, env)

  console.log('[build-android] Signing release APK with PKCS12 keystore...')
  runCommand(
    apksignerBin,
    [
      'sign',
      '--ks',
      signing.android.keystorePath,
      '--ks-type',
      'PKCS12',
      '--ks-key-alias',
      signing.android.keyAlias,
      '--ks-pass',
      `pass:${signing.android.storePassword}`,
      '--key-pass',
      `pass:${signing.android.keyPassword}`,
      '--out',
      signedLocalApk,
      alignedApk,
    ],
    androidDir,
    env,
  )

  console.log('[build-android] Verifying APK signature...')
  runCommand(apksignerBin, ['verify', '--verbose', '--print-certs', signedLocalApk], androidDir, env)

  mkdirSync(releaseAppsDir, { recursive: true })
  const apkOut = path.join(releaseAppsDir, apkName)
  copyFileSync(signedLocalApk, apkOut)
  const sha256 = sha256File(apkOut)

  console.log('[build-android] Signed Android APK copied to release/apps/:')
  console.log(`  - ${apkName} (${statSync(apkOut).size.toLocaleString()} bytes)`)
  console.log(`  - sha256: ${sha256}`)

  return {
    version,
    apkPath: apkOut,
    apkName,
    sha256,
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = new Set(process.argv.slice(2))
  buildAndroid({
    skipWebBuild: args.has('--skip-web'),
    offline: args.has('--offline'),
  })
}
