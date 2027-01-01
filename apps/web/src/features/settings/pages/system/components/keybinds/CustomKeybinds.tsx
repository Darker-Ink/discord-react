import { intl, t } from '@discord/i18n';
import { keybinds } from '@discord/settings';
import { Divider, InlineNotice, Text } from 'discord-mana';
import { Fragment } from 'react';
import { KeybindRow } from './KeybindRow';
import styles from './CustomKeybinds.module.css';

const DOWNLOAD_URL = 'https://discord.com/download';

const KeybindList = () => {
  const list = keybinds.use('list');

  if (list.length === 0) {
    return (
      <Text variant="body-sm/normal" color="text-subtle">
        {intl.string(t.USER_SETTINGS_KEYBINDS_CUSTOM_KEYBINDS_NONE)}
      </Text>
    );
  }

  return (
    <div className={styles.keybinds}>
      {list.map((keybind, index) => (
        <Fragment key={keybind.id}>
          {index > 0 && <Divider className={styles.divider} gap={24} />}
          <KeybindRow keybind={keybind} />
        </Fragment>
      ))}
    </div>
  );
};

/** Browsers don't give a page every key. */
export const CustomKeybinds = () =>
  window.desktop ? (
    <KeybindList />
  ) : (
    <InlineNotice
      type="info"
      role="none"
      message={intl.format(t.KEYBIND_IN_BROSWER_NOTICE, { downloadLink: DOWNLOAD_URL })}
    />
  );
