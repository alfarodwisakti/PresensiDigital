import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    // Vercel deploys the app at the root domain, so use '/' for production.
    base: '/',
    plugins: [react(), tailwindcss()],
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
