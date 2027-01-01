import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { useRef } from 'react';
import { confirmInstall } from '@/features/settings/pages/client/lib/pluginModals';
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
        accept=".js"
        hidden
        onChange={({ target }) => {
          const file = target.files?.[0];

          if (file) {
            void confirmInstall.open({ file });
          }

          // So that the same file can be picked again.
          target.value = '';
        }}
      />
    </div>
  );
};
