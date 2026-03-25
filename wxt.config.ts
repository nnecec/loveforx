import { defineConfig } from 'wxt'
import tailwindcss from '@tailwindcss/vite'

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  srcDir: 'src',
  manifest: {
    name: 'Lovex',
    description: 'Lovex enhances your X.com experience',
    permissions: ['storage', 'tabs'],
    host_permissions: [
      'https://x.com/*',
      'https://twitter.com/*',
      'https://*.twimg.com/*',
      'https://video.twimg.com/*',
    ],
    optional_host_permissions: ['https://*/*', 'http://*/*'],
  },
  vite: () => ({
    plugins: [tailwindcss()],
  }),
})
