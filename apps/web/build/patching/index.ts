import { globSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { parseSync, type Plugin } from 'vite';
// eslint-disable-next-line no-restricted-imports -- Vite doesn't read the path aliases for its own config.
import { getModuleId } from '../../src/features/plugins/patching/moduleId.ts';
import { findBindings } from './findBindings.ts';
import { makePatchable } from './makePatchable.ts';
import { getModulePath, ROOT, SOURCES } from './modulePath.ts';

const REGISTRY = path.resolve(import.meta.dirname, '../../src/features/plugins/patching/registry.ts');

const NAMES = 'virtual:patch-names';

const RESOLVED_NAMES = `\0${NAMES}`;

/** Stays in the code until every module was seen. */
const PLACEHOLDER = '__PATCH_NAMES__';

/** The path of a module and its names, in the order that the registry has them in. */
type ModuleNames = [modulePath: string, names: string[]];

/** In dev mode, most modules weren't asked for yet. */
const readNames = async (): Promise<Record<string, string[]>> => {
  const files = globSync(SOURCES, { cwd: ROOT, exclude: ['**/node_modules/**'] });

  const modules = await Promise.all(
    files.map(async (name): Promise<ModuleNames> => {
      const file = path.join(ROOT, name);
      const modulePath = getModulePath(file);

      if (!modulePath) {
        return ['', []];
      }

      const { program } = parseSync(file, await readFile(file, 'utf8'));

      return [modulePath, findBindings(program).bindings.map((binding) => binding.name)];
    }),
  );

  return Object.fromEntries(modules.filter(([, names]) => names.length > 0));
};

/**
 * Lets plugins replace every function, component and constant at the top level of the app's modules. Adds
 * `virtual:patch-names`, the list of all of them.
 */
export const patching = (): Plugin => {
  let isBuild = false;

  /** By the file of the module. */
  const found = new Map<string, ModuleNames>();

  return {
    name: 'patching',

    // After TypeScript and JSX.
    enforce: 'post',

    configResolved: ({ command }) => {
      isBuild = command === 'build';
    },

    resolveId: (id) => (id === NAMES ? RESOLVED_NAMES : null),

    load: async (id) => {
      if (id !== RESOLVED_NAMES) {
        return null;
      }

      return `export default JSON.parse(${isBuild ? `"${PLACEHOLDER}"` : JSON.stringify(JSON.stringify(await readNames()))});`;
    },

    transform(code, id) {
      const modulePath = getModulePath(id);
      const moduleId = modulePath && getModuleId(modulePath);

      const result =
        moduleId && makePatchable(code, this.parse(code), { id: moduleId, registry: REGISTRY, hasNames: !isBuild });

      if (!result) {
        return null;
      }

      found.set(id, [modulePath, result.names]);

      return { code: result.code, map: null };
    },

    renderChunk: (code, _chunk, _options, { chunks }) => {
      if (!code.includes(PLACEHOLDER)) {
        return null;
      }

      // Not everything that was read ends up in the app.
      const used = Object.values(chunks).flatMap(({ moduleIds }) => moduleIds.map((id) => found.get(id)));
      const names = Object.fromEntries(used.filter((entry) => entry !== undefined).sort());

      // Any quote can be around it.
      return { code: code.replace(/(["'`])__PATCH_NAMES__\1/, () => JSON.stringify(JSON.stringify(names))), map: null };
    },
  };
};
