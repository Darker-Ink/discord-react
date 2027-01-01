import { intl, t } from '@discord-react/intl';
import {
  Button,
  Heading,
  KeyCombo,
  LegacyModalFooter,
  ModalContent,
  ModalRoot,
  Text,
  type ModalRenderProps,
} from 'discord-mana';
import { ExternalLink } from '@/shared/components/ExternalLink';
import { KEYBOARD_NAVIGATION_ARTICLE } from '@/features/account/lib/helpArticles';
import styles from './KeyboardNavigationModal.module.css';

const TITLE_ID = 'keyboard-navigation-title';

const TIPS = [
  { keys: 'mod+/', text: 'List of keyboard shortcuts' },
  { keys: 'mod+k', text: 'Open the Quick Switcher—it’s the fastest way to move around!' },
];

export const KeyboardNavigationModal = ({ transitionState, onClose }: ModalRenderProps) => (
  <ModalRoot transitionState={transitionState} role="alertdialog" aria-labelledby={TITLE_ID}>
    <ModalContent className={styles.content}>
      <Heading id={TITLE_ID} className={styles.title} variant="heading-xl/semibold">
        {intl.format(t.KEYBOARD_SHORTCUTS_EXPLAINER_MODAL_TITLE, {
          tab: (_content, key) => <KeyCombo key={key} className={styles.key} shortcut="tab" />,
        })}
      </Heading>

      <Text variant="body-md/normal">
        You can navigate Discord with your tab and arrow keys just fine, but there are some other helpful things we’ve
        added.
      </Text>

      <ul className={styles.tips}>
        {TIPS.map(({ keys, text }) => (
          <li key={keys}>
            <KeyCombo shortcut={keys} />
            <Text variant="body-md/normal">{text}</Text>
          </li>
        ))}
      </ul>

      <Text variant="body-md/normal">
        This <ExternalLink href={KEYBOARD_NAVIGATION_ARTICLE}>help center article</ExternalLink> has more info.
      </Text>
    </ModalContent>

    <LegacyModalFooter>
      <Button size="sm" text="Okay" autoFocus onClick={onClose} />
    </LegacyModalFooter>
  </ModalRoot>
);
