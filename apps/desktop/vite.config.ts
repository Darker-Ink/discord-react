import { builtinModules } from 'node:module';
import { defineConfig, type EnvironmentOptions } from 'vite';
// eslint-disable-next-line no-restricted-imports -- Vite doesn't read the path aliases for its own config.
import { clientProperties } from '../web/build/clientProperties/index.ts';

const environment = (input: string, format: 'es' | 'cjs', entryFileNames: string): EnvironmentOptions => ({
  consumer: 'server',
  resolve: { noExternal: true },
  build: {
    outDir: 'dist',

    // Both builds write to the same folder.
    emptyOutDir: false,

    rolldownOptions: {
      input,
      external: ['electron', /^node:/, ...builtinModules],
      output: { format, entryFileNames },
    },
  },
});

export default defineConfig({
  plugins: [clientProperties()],
  resolve: { tsconfigPaths: true },

  environments: {
    main: environment('src/main.ts', 'es', 'main.js'),

    // It runs without the app, to open another version of it.
    helper: environment('src/updates/helper.ts', 'es', 'helper.js'),

    // A sandboxed preload can't be an ES module.
    preload: environment('src/preload/sandboxed.ts', 'cjs', 'preload.cjs'),

    // It loads native modules, and a sandbox doesn't let it.
    nativePreload: environment('src/preload/native.ts', 'cjs', 'nativePreload.cjs'),
  },

  builder: {
    buildApp: async ({ build, environments }) => {
      await build(environments.main!);
      await build(environments.helper!);
      await build(environments.preload!);
      await build(environments.nativePreload!);
    },
  },
});
