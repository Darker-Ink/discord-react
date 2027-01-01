import { intl, t } from '@discord/i18n';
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
import { helpArticle } from '@/shared/lib/helpArticle';
import { KEYBOARD_NAVIGATION_ARTICLE } from '@/features/account/lib/helpArticles';
import styles from './KeyboardNavigationModal.module.css';

const TITLE_ID = 'keyboard-navigation-title';

const TIPS = [
  { keys: 'mod+/', text: t.KEYBOARD_SHORTCUTS_EXPLAINER_LIST_SHORTCUT },
  { keys: 'mod+k', text: t.KEYBOARD_SHORTCUTS_EXPLAINER_QUICKSWITCHER_SHORTCUT },
];

export const KeyboardNavigationModal = ({ transitionState, onClose }: ModalRenderProps) => (
  <ModalRoot transitionState={transitionState} role="alertdialog" aria-labelledby={TITLE_ID}>
    <ModalContent className={styles.content}>
      <Heading id={TITLE_ID} className={styles.title} variant="heading-xl/semibold">
        {intl.format(t.KEYBOARD_SHORTCUTS_EXPLAINER_MODAL_TITLE, {
          tab: (_content, key) => <KeyCombo key={key} className={styles.key} shortcut="tab" />,
        })}
      </Heading>

      <Text variant="body-md/normal">{intl.string(t.KEYBOARD_SHORTCUTS_EXPLAINER_MODAL_BODY)}</Text>

      <ul className={styles.tips}>
        {TIPS.map(({ keys, text }) => (
          <li key={keys}>
            <KeyCombo shortcut={keys} />
            <Text variant="body-md/normal">{intl.string(text)}</Text>
          </li>
        ))}
      </ul>

      <Text variant="body-md/normal">
        {intl.format(t.KEYBOARD_SHORTCUTS_EXPLAINER_HELP_CENTER_LINK, {
          link: helpArticle(KEYBOARD_NAVIGATION_ARTICLE),
        })}
      </Text>
    </ModalContent>

    <LegacyModalFooter>
      <Button size="sm" text={intl.string(t.OKAY)} autoFocus onClick={onClose} />
    </LegacyModalFooter>
  </ModalRoot>
);
