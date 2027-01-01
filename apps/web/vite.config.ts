import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
// eslint-disable-next-line no-restricted-imports -- Vite doesn't read the path aliases for its own config.
import { intl } from '../../packages/intl/build/plugin.ts';
import { createClassNames } from './build/classNames.ts';
import { getCommit } from './build/commit.ts';
import { clientProperties } from './build/clientProperties/index.ts';
import { fastConnect } from './build/fastConnect.ts';
import { siteHeaders } from './build/siteHeaders.ts';

export default defineConfig({
  plugins: [intl(), react(), clientProperties(), fastConnect(), siteHeaders()],
  define: { 'import.meta.env.COMMIT': JSON.stringify(getCommit()) },
  resolve: { tsconfigPaths: true },
  css: { modules: { generateScopedName: createClassNames() } },
});
