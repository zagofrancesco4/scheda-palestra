import { defineConfig } from 'vite';

export default defineConfig({
  base: '/scheda-palestra/',
  build: {
    target: 'es2022',
    cssMinify: true,
    assetsInlineLimit: 0,
  },
});
