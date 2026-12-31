import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { createClassNames } from './build/classNames.ts';
import { clientProperties } from './build/clientProperties/index.ts';

export default defineConfig({
  plugins: [react(), clientProperties()],
  resolve: { tsconfigPaths: true },
  css: { modules: { generateScopedName: createClassNames() } },
});
