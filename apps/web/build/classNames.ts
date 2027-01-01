import path from 'node:path';

const MANA_DIR = path.resolve(import.meta.dirname, '../../../packages/mana');

/** `SettingControl.module.css` → `SettingControl`. */
const moduleName = (file: string) => path.basename(file).replace(/\.module\.css$/, '');

/** Some discord-mana files share a name, so the folder is included when it's different. */
const manaModuleName = (file: string) => {
  const name = moduleName(file);
  const folder = path.basename(path.dirname(file));

  return `mana-${folder === name ? name : `${folder}-${name}`}`;
};

/** What the class names of a CSS file start with. */
const getPrefix = (file: string) => {
  return path.relative(MANA_DIR, file).startsWith('..') ? moduleName(file) : manaModuleName(file);
};

/** Keeps track of which file has which name, and throws when two want the same. */
const createRegistry = () => {
  const files = new Map<string, string>();

  return (file: string) => {
    const name = getPrefix(file);
    const other = files.get(name);

    if (other !== undefined && other !== file) {
      throw new Error(`${other} and ${file} would share class names. Rename one of them.`);
    }

    files.set(name, file);

    return name;
  };
};

/** Says which CSS files have the same name, before the app needs them. `files` are all that the app can have. */
export const findSharedNames = (files: string[]) => {
  const register = createRegistry();

  return files.flatMap((file) => {
    try {
      register(file);

      return [];
    } catch (error) {
      return [(error as Error).message];
    }
  });
};

/**
 * Class names without a hash, like `StartScreen_content` and `mana-Button_button`, so custom themes don't break between
 * builds. This means CSS file names have to be unique.
 */
export const createClassNames = () => {
  const getName = createRegistry();

  return (className: string, id: string) => {
    const name = getName(id.split('?')[0]);

    // Classes like `body-md/normal` would need escaping in a theme.
    return `${name}_${className.replaceAll('/', '-')}`;
  };
};
