import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('../', import.meta.url))
const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm'

function runNpm(args, env) {
  if (process.platform === 'win32') {
    execFileSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', npmBin, ...args], {
      cwd: rootDir,
      env,
      stdio: 'inherit',
    })
    return
  }
  execFileSync(npmBin, args, {
    cwd: rootDir,
    env,
    stdio: 'inherit',
  })
}

export function buildNativeWeb() {
  const env = {
    ...process.env,
    VITE_NATIVE_APP: '1',
    VITE_BASE_PATH: './',
  }
  console.log('[build-native-web] Building native frontend bundle (VITE_NATIVE_APP=1, base=./)...')
  runNpm(['run', 'build'], env)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildNativeWeb()
}
