import type { Plugin } from 'vite';
import { compileLocale, getAllMessageNames, getLocales, readMessages } from './database.ts';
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

/** Discord's translations, with the library Discord uses. */
export const intl = (): Plugin => {
  let names = new Set<string>();

  const refresh = () => {
    readMessages();
    writeTypes();
    names = getAllMessageNames();
  };

  return {
    name: 'intl',

    // Before JSX is compiled, so that the names are still as they were written.
    enforce: 'pre',

    buildStart: refresh,

    // Nothing imports the message files, so Vite wouldn't know about them.
    configureServer: ({ watcher }) => {
      watcher.add(MESSAGES);
    },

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
        const result = shortenNames(id, code, names);

        return result === code ? null : { code: result, map: null };
      },
    },

    hotUpdate({ file, modules }) {
      if (!isMessageFile(file)) {
        return modules;
      }

      try {
        refresh();
      } catch (error) {
        this.environment.logger.error(String(error));

        return [];
      }

      return getLocales().flatMap((locale) => {
        return this.environment.moduleGraph.getModuleById(`\0${toLocaleId(locale)}`) ?? [];
      });
    },
  };
};
