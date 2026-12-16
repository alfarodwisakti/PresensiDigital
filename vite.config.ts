import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';

/**
 * Cloudflare Pages membatasi ukuran aset tunggal maksimal 25 MiB.
 * File `ort-wasm-simd-threaded.jsep-*.wasm` dari onnxruntime-web berukuran ~28.2 MiB,
 * sehingga tidak ikut dibundel ke dist/ dan dimuat dari CDN jsDelivr lewat `ort.env.wasm.wasmPaths`.
 */
function excludeOversizedOrtWasm(): Plugin {
  return {
    name: 'exclude-oversized-ort-wasm',
    generateBundle(_options, bundle) {
      for (const fileName of Object.keys(bundle)) {
        if (/ort-wasm-.*\.wasm$/i.test(fileName)) {
          delete bundle[fileName];
        }
      }
    },
  };
}

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [react(), tailwindcss(), excludeOversizedOrtWasm()],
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
