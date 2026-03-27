import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app'
import '@/assets/global.css'
import {
  APP_SETTINGS_STORAGE_KEY,
  AppAppearance,
  appSettings,
  defaultAppSettings,
  normalizeAppAppearance,
} from '@/lib/app-settings'
import { applyThemeMode, resolveThemeMode } from './theme'

const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)')
let systemPrefersDark = colorSchemeQuery.matches
let activeAppearance: AppAppearance = defaultAppSettings.appearance

function syncTheme() {
  applyThemeMode(resolveThemeMode(activeAppearance, systemPrefersDark))
}

function handleColorSchemeChange(event: MediaQueryListEvent) {
  systemPrefersDark = event.matches

  if (activeAppearance === 'system') {
    syncTheme()
  }
}

syncTheme()

if (typeof colorSchemeQuery.addEventListener === 'function') {
  colorSchemeQuery.addEventListener('change', handleColorSchemeChange)
  window.addEventListener(
    'unload',
    () => colorSchemeQuery.removeEventListener('change', handleColorSchemeChange),
    { once: true },
  )
} else {
  colorSchemeQuery.addListener(handleColorSchemeChange)
  window.addEventListener(
    'unload',
    () => colorSchemeQuery.removeListener(handleColorSchemeChange),
    { once: true },
  )
}

const handleStorageChange: Parameters<typeof browser.storage.onChanged.addListener>[0] = (
  changes,
  areaName,
) => {
  if (areaName !== 'local') return

  const nextSettings = changes[APP_SETTINGS_STORAGE_KEY]?.newValue

  if (!nextSettings || typeof nextSettings !== 'object') {
    return
  }

  activeAppearance = normalizeAppAppearance(
    (nextSettings as { appearance?: AppAppearance }).appearance,
  )
  syncTheme()
}

browser.storage.onChanged.addListener(handleStorageChange)
window.addEventListener(
  'unload',
  () => browser.storage.onChanged.removeListener(handleStorageChange),
  { once: true },
)

async function initializeAppearance() {
  const storedSettings = await appSettings.get()
  activeAppearance = storedSettings.appearance
  syncTheme()
}

void initializeAppearance()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
