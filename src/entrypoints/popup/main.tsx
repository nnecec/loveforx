import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app.tsx'
import '@/assets/global.css'

const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)')

function applySystemTheme(isDark: boolean) {
  document.documentElement.classList.toggle('dark', isDark)
  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light'
}

applySystemTheme(colorSchemeQuery.matches)

const handleColorSchemeChange = (event: MediaQueryListEvent) => {
  applySystemTheme(event.matches)
}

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

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
