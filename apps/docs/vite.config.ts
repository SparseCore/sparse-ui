import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const here = path.dirname(fileURLToPath(import.meta.url));
const registry = path.resolve(here, '../../registry');

// The gallery imports the registry sources directly, with the same aliases an installed app uses.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      { find: /^@\/components\/ui\//, replacement: `${registry}/ui/` },
      { find: /^@\/lib\//, replacement: `${registry}/lib/` },
    ],
    dedupe: ['react', 'react-dom'],
  },
  server: { port: 1441, strictPort: true },
  build: { target: 'es2022' },
});
