import type { Plugin, ViteDevServer } from 'vite';
import { compileLocale, getLocales, readMessages } from './database.ts';
import { isMessageFile, MESSAGES } from './paths.ts';
import { shortenNames } from './shortenNames.ts';
import { writeTypes } from './writeTypes.ts';

const MODULE_ID = 'virtual:intl';
const RESOLVED_ID = `\0${MODULE_ID}`;

const toLocaleId = (locale: string) => `${MODULE_ID}/${locale}`;

/** Where each language is loaded from, and in dev, what happens when its text was edited. */
const createImportsModule = () => {
  const locales = getLocales();
  const imports = locales.map((locale) => `${JSON.stringify(locale)}: () => import('${toLocaleId(locale)}'),`);

  return `
    export const imports = {
      ${imports.join('\n      ')}
    };

    let listener = () => {};

    export const onUpdate = (next) => {
      listener = next;
    };

    if (import.meta.hot) {
      const locales = ${JSON.stringify(locales)};

      import.meta.hot.accept(${JSON.stringify(locales.map(toLocaleId))}, (modules) => {
        modules.forEach((module, index) => module && listener(locales[index], module.default));
      });
    }
  `;
};

/** A pull changes hundreds of files at once, and they're all read again in one go. */
const UPDATE_DELAY = 100;

const refresh = () => {
  readMessages();
  writeTypes();
};

const watchMessages = ({ watcher, config, environments: { client } }: ViteDevServer) => {
  let timer: NodeJS.Timeout | undefined;

  const update = () => {
    try {
      refresh();
    } catch (error) {
      config.logger.error(String(error));

      return;
    }

    for (const locale of getLocales()) {
      const module = client.moduleGraph.getModuleById(`\0${toLocaleId(locale)}`);

      if (module) {
        void client.reloadModule(module);
      }
    }
  };

  // Nothing imports the message files, so Vite wouldn't know about them.
  watcher.add(MESSAGES);

  watcher.on('all', (_, file) => {
    if (isMessageFile(file)) {
      clearTimeout(timer);
      timer = setTimeout(update, UPDATE_DELAY);
    }
  });
};

/** Discord's translations, with the library Discord uses. */
export const intl = (): Plugin => ({
  name: 'intl',

  // Before JSX is compiled, so that the names are still as they were written.
  enforce: 'pre',

  buildStart: refresh,
  configureServer: watchMessages,

  resolveId: (id) => (id === MODULE_ID || id.startsWith(`${MODULE_ID}/`) ? `\0${id}` : null),

  load: (id) => {
    if (id === RESOLVED_ID) {
      return createImportsModule();
    }

    if (id.startsWith(`${RESOLVED_ID}/`)) {
      const messages = compileLocale(id.slice(RESOLVED_ID.length + 1));

      return `export default JSON.parse(${JSON.stringify(JSON.stringify(messages))});`;
    }

    return null;
  },

  transform: {
    filter: { id: { include: /\.tsx?$/, exclude: /node_modules/ }, code: /\bt[.[]/ },

    handler: (code, id) => {
      const result = shortenNames(id, code);

      return result === code ? null : { code: result, map: null };
    },
  },
});
