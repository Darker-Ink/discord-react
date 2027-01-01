import { intl, t } from '@discord/i18n';
import {
  AdvancedScrollerAuto,
  Heading,
  KeyCombo,
  ModalRoot,
  ModalSize,
  Text,
  type ModalRenderProps,
} from 'discord-mana';
import { shortcutGroups, type ShortcutGroup } from '@/features/account/lib/keyboardShortcuts';
import { DanceArrows } from './DanceArrows';
import styles from './KeyboardShortcutsModal.module.css';

const Group = ({ title, description, shortcuts }: ShortcutGroup) => (
  <section className={styles.group}>
    <Heading variant="heading-lg/semibold">{intl.string(title)}</Heading>

    {description && (
      <Text className={styles.description} variant="body-sm/normal">
        {intl.string(description)}
      </Text>
    )}

    <div className={styles.shortcuts}>
      {shortcuts.map((shortcut) => (
        <div key={shortcut.keys.join()} className={styles.shortcut}>
          <Text variant="body-sm/normal">{intl.string(shortcut.description)}</Text>

          <div>
            {shortcut.keys.map((keys) => (
              <KeyCombo key={keys} className={styles.combo} shortcut={keys} />
            ))}
          </div>
        </div>
      ))}
    </div>
  </section>
);

export const KeyboardShortcutsModal = ({ transitionState }: ModalRenderProps) => (
  <ModalRoot transitionState={transitionState} size={ModalSize.DYNAMIC} aria-label={intl.string(t.KEYBINDS)}>
    <div className={styles.modal}>
      <Heading className={styles.title} variant="heading-xxl/medium" color="text-strong">
        {intl.string(t.KEYBIND_DESCRIPTION_MODAL_TITLE)} <KeyCombo shortcut="mod+/" />
      </Heading>

      <div className={styles.subtitle}>{intl.string(t.KEYBIND_DESCRIPTION_MODAL_SUBTITLE)}</div>
      <DanceArrows />

      <AdvancedScrollerAuto fade>
        {shortcutGroups.map((group, index) => (
          <Group key={index} {...group} />
        ))}
      </AdvancedScrollerAuto>
    </div>
  </ModalRoot>
);
