import path from 'node:path';
import { build, type Plugin, type ResolvedConfig } from 'vite';
import { clientProperties } from './clientProperties/index.ts';

const ENTRY = 'src/fastConnect.ts';
const FILE_NAME = 'fast-connect.js';

/** One small script with everything in it, so that it doesn't wait for the app's files. */
const bundle = async ({ root, mode }: ResolvedConfig) => {
  const results = await build({
    configFile: false,
    root,
    mode,
    logLevel: 'warn',
    publicDir: false,
    plugins: [clientProperties({ preferCache: true })],
    resolve: { tsconfigPaths: true },
    build: {
      write: false,

      // Most constants aren't used here. Without this they'd all stay in, 300 kB of them.
      rolldownOptions: { treeshake: { moduleSideEffects: false, propertyReadSideEffects: false } },

      lib: { entry: path.join(root, ENTRY), formats: ['iife'], name: 'fastConnect', fileName: () => FILE_NAME },
    },
  });

  const [result] = Array.isArray(results) ? results : [results];

  if (!('output' in result)) {
    throw new Error("The fast connect script can't be built in watch mode");
  }

  return result.output[0].code;
};

/** Puts the script that connects to the gateway in front of the app. */
export const fastConnect = (): Plugin => {
  let config: ResolvedConfig;

  return {
    name: 'fast-connect',

    configResolved: (resolved) => {
      config = resolved;
    },

    async buildStart() {
      if (config.command === 'build') {
        this.emitFile({ type: 'asset', name: FILE_NAME, source: await bundle(config) });
      }
    },

    transformIndexHtml: {
      order: 'post',

      handler: (_html, { bundle: files = {} }) => {
        const file = Object.values(files).find((item) => item.type === 'asset' && item.names.includes(FILE_NAME));

        const attrs = file ? { src: `${config.base}${file.fileName}` } : { type: 'module', src: `/${ENTRY}` };

        return [{ tag: 'script', attrs, injectTo: 'head-prepend' }];
      },
    },
  };
};
