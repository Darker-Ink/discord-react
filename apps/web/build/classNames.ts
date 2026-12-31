import path from 'node:path';

const MANA_DIR = path.resolve(import.meta.dirname, '../../../packages/mana');

/** `SettingControl.module.css` → `SettingControl`. */
const moduleName = (file: string) => path.basename(file).replace(/\.module\.css$/, '');

/** discord-mana has files with the same name in different folders, so its names include the folder when it differs. */
const manaModuleName = (file: string) => {
  const name = moduleName(file);
  const folder = path.basename(path.dirname(file));

  return `mana-${folder === name ? name : `${folder}-${name}`}`;
};

/**
 * CSS Modules class names that custom themes can rely on: `SettingControl_row` in the client and `mana-Button_button`
 * in discord-mana, the same in every build. Without a hash to tell them apart, file names have to be unique.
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

    // discord-mana has classes like `body-md/normal`, which a theme would have to escape.
    return `${name}_${className.replaceAll('/', '-')}`;
  };
};
