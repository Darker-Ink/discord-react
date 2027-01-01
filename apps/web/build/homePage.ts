import path from 'node:path';
import { build, type Plugin, type ResolvedConfig } from 'vite';

const PAGE = 'home.html';

/** By itself, so that it has nothing of the app in it. */
const buildPage = ({ root, mode }: ResolvedConfig) =>
  build({
    configFile: false,
    root,
    mode,
    logLevel: 'warn',
    publicDir: false,
    build: { write: false, rolldownOptions: { input: path.join(root, PAGE) } },
  });

/** Adds the home page to the website. During development it's at `/home.html`. */
export const homePage = (): Plugin => {
  let config: ResolvedConfig;

  return {
    name: 'home-page',
    apply: 'build',

    configResolved: (resolved) => {
      config = resolved;
    },

    async buildStart() {
      const results = await buildPage(config);
      const [result] = Array.isArray(results) ? results : [results];

      if (!('output' in result)) {
        throw new Error("The home page can't be built in watch mode");
      }

      for (const file of result.output) {
        // It has no scripts of its own, but there's always an empty one.
        if (file.type === 'asset') {
          this.emitFile({ type: 'asset', fileName: file.fileName, source: file.source });
        }
      }
    },
  };
};
