import { intl, t } from '@discord-react/intl';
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
    <Heading variant="heading-lg/semibold">{title}</Heading>

    {description && (
      <Text className={styles.description} variant="body-sm/normal">
        {description}
      </Text>
    )}

    <div className={styles.shortcuts}>
      {shortcuts.map((shortcut) => (
        <div key={shortcut.description} className={styles.shortcut}>
          <Text variant="body-sm/normal">{shortcut.description}</Text>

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
        {shortcutGroups.map((group) => (
          <Group key={group.title} {...group} />
        ))}
      </AdvancedScrollerAuto>
    </div>
  </ModalRoot>
);
