import type { Plugin } from 'vite';
import { readCache, writeCache } from './cache.ts';
import { fetchProperties } from './fetchProperties.ts';

const MODULE_ID = 'virtual:client-properties';
const RESOLVED_ID = `\0${MODULE_ID}`;
const DAY = 24 * 60 * 60 * 1000;

interface LoadOptions {
  /** Skips the request when the cached copy is less than a day old. */
  preferCache: boolean;

  warn: (message: string) => void;
}

const loadProperties = async ({ preferCache, warn }: LoadOptions) => {
  const cached = await readCache();

  if (preferCache && cached && Date.now() - cached.fetchedAt < DAY) {
    return cached.properties;
  }

  try {
    const properties = await fetchProperties();

    await writeCache(properties);

    return properties;
  } catch (cause) {
    if (!cached) {
      throw new Error("Couldn't get Discord's client properties, and there's no cached copy to use.", { cause });
    }

    const date = new Date(cached.fetchedAt).toLocaleString();

    warn(`Couldn't get Discord's client properties, using the ones from ${date}. ${cause}`);

    return cached.properties;
  }
};

/** Makes the client properties of the official apps available as `virtual:client-properties`. */
export const clientProperties = ({ preferCache = false }: Partial<Pick<LoadOptions, 'preferCache'>> = {}): Plugin => {
  let isDev = false;

  return {
    name: 'client-properties',

    configResolved: ({ command }) => {
      isDev = command === 'serve';
    },

    resolveId: (id) => (id === MODULE_ID ? RESOLVED_ID : null),

    async load(id) {
      if (id !== RESOLVED_ID) {
        return null;
      }

      const properties = await loadProperties({
        preferCache: preferCache || isDev,
        warn: (message) => this.warn(message),
      });

      return `export default ${JSON.stringify(properties)};`;
    },
  };
};
