import { createHash } from 'node:crypto';
import path from 'node:path';
import { build, type Plugin, type ResolvedConfig } from 'vite';
import { clientProperties } from './clientProperties/index.ts';

const ENTRY = 'src/fastConnect.ts';
const NAME = 'fast-connect';

interface Script {
  fileName: string;
  code: string;
  map: string | undefined;
}

/** One small script with everything in it, so that it doesn't wait for the app's files. */
const bundle = async ({ root, mode, build: { assetsDir, sourcemap } }: ResolvedConfig): Promise<Script> => {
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

      // The link to it is added below, as its name isn't known here.
      sourcemap: sourcemap && 'hidden',

      // Most constants aren't used here. Without this they'd all stay in, 300 kB of them.
      rolldownOptions: { treeshake: { moduleSideEffects: false, propertyReadSideEffects: false } },

      lib: { entry: path.join(root, ENTRY), formats: ['iife'], name: 'fastConnect', fileName: () => `${NAME}.js` },
    },
  });

  const [result] = Array.isArray(results) ? results : [results];

  if (!('output' in result)) {
    throw new Error("The fast connect script can't be built in watch mode");
  }

  const { code, map } = result.output[0];
  const fileName = `${NAME}-${createHash('sha256').update(code).digest('base64url').slice(0, 8)}.js`;

  return {
    fileName: `${assetsDir}/${fileName}`,
    code: map ? `${code}\n//# sourceMappingURL=${fileName}.map\n` : code,
    map: map?.toString(),
  };
};

/** Puts the script that connects to the gateway in front of the app. */
export const fastConnect = (): Plugin => {
  let config: ResolvedConfig;
  let script: Script | undefined;

  return {
    name: 'fast-connect',

    configResolved: (resolved) => {
      config = resolved;
    },

    async buildStart() {
      if (config.command === 'build') {
        script = await bundle(config);

        const { fileName, code, map } = script;

        this.emitFile({ type: 'asset', fileName, source: code });

        if (map) {
          this.emitFile({ type: 'asset', fileName: `${fileName}.map`, source: map });
        }
      }
    },

    transformIndexHtml: {
      order: 'post',

      handler: () => {
        const attrs = script ? { src: `${config.base}${script.fileName}` } : { type: 'module', src: `/${ENTRY}` };

        return [{ tag: 'script', attrs, injectTo: 'head-prepend' }];
      },
    },
  };
};
