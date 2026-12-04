import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import 'katex/dist/katex.min.css'
import './index.css'
import App from './App.tsx'
import { getAppRuntimePlatform, isNativeAppRuntime } from './utils/nativeRuntime'

const isNative = isNativeAppRuntime()

if (typeof document !== 'undefined') {
  const platform = getAppRuntimePlatform()
  if (platform !== 'web') {
    document.documentElement.classList.add('native-app', `native-${platform}`)
  }
}

if (!isNative && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  let refreshing = false
  navigator.serviceWorker.getRegistration?.().then((registration) => {
    registration?.update().catch(() => {
      // Ignore update errors when offline.
    })
  })
  const hadController = Boolean(navigator.serviceWorker.controller)
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || refreshing) return
    refreshing = true
    window.location.reload()
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isNative ? (
      <HashRouter>
        <App />
      </HashRouter>
    ) : (
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
      </BrowserRouter>
    )}
  </StrictMode>,
)
