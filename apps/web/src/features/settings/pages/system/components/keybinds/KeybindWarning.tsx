import { intl, t } from '@discord/i18n';
import { InlineNotice } from 'discord-mana';
import { isBuiltInShortcut, isNavigationShortcut } from '@/features/keybinds';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './KeybindWarning.module.css';

const KEYBOARD_NAVIGATION_ARTICLE = '1500000056121';

interface KeybindWarningProps {
  shortcut: string[];
}

const getMessage = (shortcut: string[]) => {
  if (isBuiltInShortcut(shortcut)) {
    return intl.string(t.KEYBIND_CONFLICT);
  }

  return (
    isNavigationShortcut(shortcut) &&
    intl.format(t.KEYBIND_NAVIGATION_CONFLICT, { keyboardNavArticle: helpArticle(KEYBOARD_NAVIGATION_ARTICLE) })
  );
};

/** For keys that do something already. */
export const KeybindWarning = ({ shortcut }: KeybindWarningProps) => {
  const message = getMessage(shortcut);

  return (
    message && (
      <div className={styles.warning}>
        <InlineNotice type="warning" role="status" message={message} />
      </div>
    )
  );
};
