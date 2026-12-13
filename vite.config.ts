import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * Dev-only: lets render.html (the render studio) save still images of the 3D scene
 * into public/renders/. Not part of the production build.
 */
function renderStudio(): Plugin {
  return {
    name: 'cng-render-studio',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__save-render', (req, res) => {
        const name = new URL(req.url ?? '', 'http://x').searchParams.get('name') ?? '';
        if (req.method !== 'POST' || !/^[a-z0-9-]{1,40}$/.test(name)) {
          res.statusCode = 400;
          res.end('bad request');
          return;
        }
        const chunks: Buffer[] = [];
        req.on('data', c => chunks.push(c));
        req.on('end', () => {
          const dir = resolve(server.config.root, 'public/renders');
          mkdirSync(dir, { recursive: true });
          const buf = Buffer.concat(chunks);
          writeFileSync(resolve(dir, `${name}.webp`), buf);
          res.end(`saved ${name}.webp (${Math.round(buf.length / 1024)} KB)`);
        });
      });
    }
  };
}

// base './' keeps asset paths relative, so the build works on any host or sub-path.
// PREVIEW=1 inlines the fonts into the CSS (for hosts that only allow same-document fonts).
export default defineConfig({
  base: './',
  plugins: [react(), renderStudio()],
  build: {
    // English at /, French at /fr/, each with /services/, /projects/ and /contact/ (copy in src/i18n.ts, chosen by <html lang>; page by data-page)
    rollupOptions: {
      input: Object.fromEntries(
        ['', 'services/', 'projects/', 'contact/', 'fr/', 'fr/services/', 'fr/projects/', 'fr/contact/'].map(p => [p.replace(/\//g, '-').replace(/-$/, '') || 'index', resolve(import.meta.dirname, `${p}index.html`)])
      )
    },
    ...(process.env.PREVIEW ? { outDir: 'dist-preview', assetsInlineLimit: 1_000_000 } : {})
  },
})
