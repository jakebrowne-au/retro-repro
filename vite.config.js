import { defineConfig, loadEnv } from 'vite';
import { resolve } from 'node:path';
import { aiPlugin } from './src/server/ai.js';
import { gamesPlugin } from './src/server/games.js';
import { studioPlugin } from './src/server/studio.js';
import { cataloguePlugin } from './src/server/catalogue.js';
import { assetsPlugin } from './src/server/assets.js';
import { designPlugin } from './src/server/design.js';

export default defineConfig(({ mode }) => {
  // Make .env available to the optional AI endpoint (ANTHROPIC_API_KEY, AI_ENABLED, ANTHROPIC_MODEL).
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
  return {
    plugins: [aiPlugin(), gamesPlugin(), studioPlugin(), cataloguePlugin(), assetsPlugin(), designPlugin()],
    build: {
      rollupOptions: {
        input: {
          home: resolve(import.meta.dirname, 'index.html'),
          cover: resolve(import.meta.dirname, 'src/ui/cover/index.html'),
          manual: resolve(import.meta.dirname, 'src/ui/manual/index.html'),
          gallery: resolve(import.meta.dirname, 'src/ui/gallery/index.html'),
          pipeline: resolve(import.meta.dirname, 'src/ui/pipeline/index.html'),
          assets: resolve(import.meta.dirname, 'src/ui/assets/index.html'),
          book: resolve(import.meta.dirname, 'src/ui/book/index.html'),
          desk: resolve(import.meta.dirname, 'src/ui/desk/index.html'),
          box3d: resolve(import.meta.dirname, 'src/ui/box3d/index.html'),
          headlessCover: resolve(import.meta.dirname, 'src/headless/cover.html'),
          headlessManual: resolve(import.meta.dirname, 'src/headless/manual.html'),
        },
      },
    },
  };
});
