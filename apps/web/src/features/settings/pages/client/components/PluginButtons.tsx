import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { useRef } from 'react';
import { addPlugins } from '@/features/settings/pages/client/lib/addPlugins';
import styles from './PluginButtons.module.css';

/** To get more plugins. */
export const PluginButtons = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const folder = window.desktop?.plugins;

  return (
    <div className={styles.buttons}>
      {folder && (
        <Button
          variant="secondary"
          size="sm"
          text={intl.string(t.CLIENT_PLUGINS_OPEN_FOLDER)}
          onClick={folder.openFolder}
        />
      )}

      <Button size="sm" text={intl.string(t.CLIENT_PLUGINS_INSTALL)} onClick={() => inputRef.current?.click()} />

      <input
        ref={inputRef}
        type="file"
        accept=".js,.zip"
        multiple
        hidden
        onChange={({ target }) => {
          void addPlugins([...(target.files ?? [])]);

          // So that the same files can be picked again.
          target.value = '';
        }}
      />
    </div>
  );
};
