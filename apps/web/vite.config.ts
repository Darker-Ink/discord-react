import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { createClassNames } from './build/classNames.ts';

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  css: { modules: { generateScopedName: createClassNames() } },
});
