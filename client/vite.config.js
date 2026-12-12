import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Start downloading the two fonts used above the fold (body text and headings)
// together with the CSS, instead of after it has been read.
const PRELOAD_FONTS = /(inter-latin-wght-normal|fraunces-latin-opsz-normal)-[\w-]+\.woff2$/

function preloadFonts() {
  return {
    name: 'preload-fonts',
    apply: 'build',
    transformIndexHtml(html, ctx) {
      return Object.keys(ctx.bundle || {})
        .filter((file) => PRELOAD_FONTS.test(file))
        .map((file) => ({
          tag: 'link',
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${file}`, crossorigin: '' },
          injectTo: 'head',
        }))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), preloadFonts()],
})
