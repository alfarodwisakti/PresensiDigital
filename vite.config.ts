import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';

const ORT_WASM_FILES = [
  'ort-wasm-simd-threaded.wasm',
  'ort-wasm-simd-threaded.mjs',
] as const;

/**
 * 1. Membuang file WASM raksasa (>25 MiB seperti jsep/asyncify) dari bundle Rollup agar lulus
 *    batas aset 25 MiB Cloudflare Pages dan tidak menduplikasi file WASM.
 * 2. Menyalin runtime ringan `ort-wasm-simd-threaded.wasm` (15 MB) + `.mjs` ke `dist/ort/`
 *    saat build (dan melayaninya di `/ort/` saat `vite dev`) sehingga Cloudflare Pages dan
 *    APK Android memuat WASM secara lokal tanpa unduh 29 MB dari CDN eksternal.
 */
function bundleLightweightOrtWasm(): Plugin {
  const ortDistDir = path.resolve(__dirname, 'node_modules/onnxruntime-web/dist');
  let outDir = path.resolve(__dirname, 'dist');

  return {
    name: 'bundle-lightweight-ort-wasm',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use('/ort', (req, res, next) => {
        const cleanName = (req.url || '').split('?')[0].replace(/^\/+/, '');
        if (!ORT_WASM_FILES.includes(cleanName as (typeof ORT_WASM_FILES)[number])) {
          return next();
        }
        const filePath = path.join(ortDistDir, cleanName);
        if (!fs.existsSync(filePath)) return next();
        res.setHeader(
          'Content-Type',
          cleanName.endsWith('.wasm') ? 'application/wasm' : 'application/javascript'
        );
        fs.createReadStream(filePath).pipe(res);
      });
    },
    generateBundle(_options, bundle) {
      for (const fileName of Object.keys(bundle)) {
        if (/ort-wasm-.*\.(wasm|mjs)$/i.test(fileName)) {
          delete bundle[fileName];
        }
      }
    },
    closeBundle() {
      if (!fs.existsSync(outDir)) return;
      const targetDir = path.join(outDir, 'ort');
      fs.mkdirSync(targetDir, { recursive: true });
      for (const file of ORT_WASM_FILES) {
        const src = path.join(ortDistDir, file);
        const dest = path.join(targetDir, file);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, dest);
        }
      }
    },
  };
}

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [react(), tailwindcss(), bundleLightweightOrtWasm()],
    build: {
      target: 'es2020',
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('react-dom') || id.includes('/react/')) return 'vendor-react';
            if (id.includes('@supabase/')) return 'vendor-supabase';
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (id.includes('xlsx')) return 'vendor-xlsx';
            if (id.includes('jspdf') || id.includes('html2canvas')) return 'vendor-pdf';
            if (id.includes('html5-qrcode') || id.includes('qrcode')) return 'vendor-qr';
            if (id.includes('gsap') || id.includes('lenis') || id.includes('motion')) return 'vendor-motion';
            return undefined;
          },
        },
      },
    },
    resolve: {
      dedupe: ['@tensorflow/tfjs-core'],
      alias: [
        {
          find: /^@tensorflow\/tfjs-core$/,
          replacement: path.resolve(__dirname, 'node_modules/@tensorflow/tfjs-core/dist/index.js'),
        },
        { find: '@', replacement: path.resolve(__dirname, '.') },
      ],
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
