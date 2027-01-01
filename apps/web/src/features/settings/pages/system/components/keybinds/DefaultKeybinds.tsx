import { intl, t } from '@discord/i18n';
import { Divider, FieldSet, KeyCombo, Stack, Text } from 'discord-mana';
import { Fragment } from 'react';
import { SHORTCUT_GROUPS, SHORTCUTS_LIST_KEYS, type ShortcutGroup } from '@/shared/lib/keyboardShortcuts';
import styles from './DefaultKeybinds.module.css';

const { messages, navigation, dragAndDrop, chat, voiceAndVideo, miscellaneous } = SHORTCUT_GROUPS;

const LIST_OF_ALL = { description: t.USER_SETTINGS_KEYBINDS_SHOW_LIST_TITLE, keys: [SHORTCUTS_LIST_KEYS] };

const GROUPS: Partial<ShortcutGroup>[] = [
  { shortcuts: [LIST_OF_ALL] },
  messages,
  navigation,
  dragAndDrop,
  chat,
  voiceAndVideo,
  miscellaneous,
];

const ShortcutGroupView = ({ title, description, shortcuts = [] }: Partial<ShortcutGroup>) => (
  <FieldSet label={title && intl.string(title)} description={description && intl.string(description)}>
    <div className={styles.group}>
      {shortcuts.map((shortcut, index) => (
        <Fragment key={index}>
          {index > 0 && <Divider />}

          <div className={styles.shortcut}>
            <Text variant="body-md/normal">{intl.string(shortcut.description)}</Text>

            <div className={styles.keys}>
              {shortcut.keys.map((keys) => (
                <KeyCombo key={keys} shortcut={keys} className={styles.combo} />
              ))}
            </div>
          </div>
        </Fragment>
      ))}
    </div>
  </FieldSet>
);

/** What works without setting anything up. */
export const DefaultKeybinds = () => (
  <Stack gap={48}>
    {GROUPS.map((group, index) => (
      <ShortcutGroupView key={index} {...group} />
    ))}
  </Stack>
);
