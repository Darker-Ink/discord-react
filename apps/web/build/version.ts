import type { Plugin } from 'vite';

/** `version.json`, where pages that are open find out which version is online. */
export const version = (commit: string): Plugin => ({
  name: 'version',
  apply: 'build',

  generateBundle() {
    const source = JSON.stringify({ commit, builtAt: new Date().toISOString() });

    this.emitFile({ type: 'asset', fileName: 'version.json', source });
  },
});
