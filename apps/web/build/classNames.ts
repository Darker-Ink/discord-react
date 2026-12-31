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

/**
 * Class names without a hash, like `StartScreen_content` and `mana-Button_button`, so custom themes don't break between
 * builds. This means CSS file names have to be unique.
 */
export const createClassNames = () => {
  const files = new Map<string, string>();

  return (className: string, id: string) => {
    const file = id.split('?')[0];
    const name = path.relative(MANA_DIR, file).startsWith('..') ? moduleName(file) : manaModuleName(file);
    const other = files.get(name);

    if (other !== undefined && other !== file) {
      throw new Error(`${other} and ${file} would share class names. Rename one of them.`);
    }

    files.set(name, file);

    // Classes like `body-md/normal` would need escaping in a theme.
    return `${name}_${className.replaceAll('/', '-')}`;
  };
};
