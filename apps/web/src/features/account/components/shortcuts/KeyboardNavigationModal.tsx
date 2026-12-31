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

const TIPS = [
  { keys: 'mod+/', text: 'List of keyboard shortcuts' },
  { keys: 'mod+k', text: 'Open the Quick Switcher—it’s the fastest way to move around!' },
];

export const KeyboardNavigationModal = ({ transitionState, onClose }: ModalRenderProps) => (
  <ModalRoot transitionState={transitionState} role="alertdialog" aria-label="Keyboard navigation">
    <ModalContent className={styles.content}>
      <Heading className={styles.title} variant="heading-xl/semibold">
        Hey there <KeyCombo shortcut="tab" /> friend
      </Heading>

      <Text variant="body-md/normal">
        You can navigate Discord with your tab and arrow keys just fine, but there are some other helpful things we’ve
        added.
      </Text>

      <ul className={styles.tips}>
        {TIPS.map(({ keys, text }) => (
          <li key={keys} className={styles.tip}>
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
