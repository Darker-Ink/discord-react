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

          <div className={styles.keys}>
            {shortcut.keys.map((keys) => (
              <KeyCombo key={keys} shortcut={keys} />
            ))}
          </div>
        </div>
      ))}
    </div>
  </section>
);

export const KeyboardShortcutsModal = ({ transitionState }: ModalRenderProps) => (
  <ModalRoot transitionState={transitionState} size={ModalSize.DYNAMIC} aria-label="Keyboard shortcuts">
    <div className={styles.modal}>
      <header className={styles.header}>
        <div>
          <Heading className={styles.title} variant="heading-xxl/medium" color="text-strong">
            Keyboard Combos <KeyCombo shortcut="mod+/" />
          </Heading>

          <Text variant="body-md/normal">Master these to be the greatest Discord Discord Revolution player</Text>
        </div>

        <DanceArrows />
      </header>

      <AdvancedScrollerAuto fade>
        {shortcutGroups.map((group) => (
          <Group key={group.title} {...group} />
        ))}
      </AdvancedScrollerAuto>
    </div>
  </ModalRoot>
);
