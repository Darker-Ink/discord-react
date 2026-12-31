import { builtinModules } from 'node:module';
import { defineConfig, type EnvironmentOptions } from 'vite';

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
  resolve: { tsconfigPaths: true },

  environments: {
    main: environment('src/main.ts', 'es', 'main.js'),

    // A sandboxed preload can't be an ES module.
    preload: environment('src/preload.ts', 'cjs', 'preload.cjs'),
  },

  builder: {
    buildApp: async ({ build, environments }) => {
      await build(environments.main!);
      await build(environments.preload!);
    },
  },
});
