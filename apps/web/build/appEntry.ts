import path from 'node:path';
import type { HtmlTagDescriptor, Plugin, ResolvedConfig, Rolldown } from 'vite';

/** Imported by `main.tsx` once the plugins are ready. */
const APP = 'src/app/start.tsx';

type Bundle = Rolldown.OutputBundle;

const isChunk = (file: Bundle[string] | undefined): file is Rolldown.OutputChunk => file?.type === 'chunk';

/** The chunk and everything that it imports, which comes before it. */
const collect = (bundle: Bundle, fileName: string, seen = new Set<string>()): Rolldown.OutputChunk[] => {
  const chunk = bundle[fileName];

  if (!isChunk(chunk) || seen.has(fileName)) {
    return [];
  }

  seen.add(fileName);

  return [...chunk.imports.flatMap((name) => collect(bundle, name, seen)), chunk];
};

/**
 * The page only knows what its own script needs, and that one waits for plugins before it imports the app. This lets the
 * browser load the app's files at the same time.
 */
export const appEntry = (): Plugin => {
  let config: ResolvedConfig;

  return {
    name: 'app-entry',
    apply: 'build',

    config: ({ root = '.' }) => ({
      build: { rolldownOptions: { input: { index: path.resolve(root, 'index.html'), app: path.resolve(root, APP) } } },
    }),

    configResolved: (resolved) => {
      config = resolved;
    },

    transformIndexHtml: {
      order: 'post',

      handler: (html, { bundle = {} }) => {
        const app = Object.values(bundle).find(
          (file) => isChunk(file) && file.facadeModuleId === path.join(config.root, APP),
        );

        const chunks = app ? collect(bundle, app.fileName) : [];

        const styles = new Set(chunks.flatMap(({ viteMetadata }) => [...(viteMetadata?.importedCss ?? [])]));

        const has = (fileName: string) => html.includes(`"${config.base}${fileName}"`);

        const toTag = (rel: string, fileName: string): HtmlTagDescriptor => ({
          tag: 'link',
          attrs: { rel, crossorigin: true, href: config.base + fileName },
          injectTo: 'head',
        });

        return {
          // All of them are added again, as their order decides which styles win.
          html: html.replace(/\s*<link rel="stylesheet"[^>]*>/g, (link) => {
            return [...styles].some((fileName) => link.includes(fileName)) ? '' : link;
          }),

          tags: [
            ...chunks.filter(({ fileName }) => !has(fileName)).map(({ fileName }) => toTag('modulepreload', fileName)),
            ...[...styles].map((fileName) => toTag('stylesheet', fileName)),
          ],
        };
      },
    },
  };
};
