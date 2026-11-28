import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { webAlias } from './vite.config.ts';

// The standalone build (`npm run build:node`), in two passes: the website into
// dist/node/client, then the Node.js server (src/server/node.ts) into
// dist/node/server/node.js with its dependencies bundled in, so that the
// container needs no node_modules.
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  resolve: { alias: webAlias },
  ssr: { noExternal: true },
  build: {
    outDir: isSsrBuild ? 'dist/node/server' : 'dist/node/client',
    emptyOutDir: true,
    copyPublicDir: !isSsrBuild,
  },
}));
