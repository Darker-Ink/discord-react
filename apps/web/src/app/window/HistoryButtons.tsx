import { intl, t } from '@discord-react/intl';
import { ArrowLargeLeftIcon, ArrowLargeRightIcon } from 'discord-mana';
import { useEffect } from 'react';
import { HistoryButton } from './HistoryButton';
import styles from './HistoryButtons.module.css';
import { useHistoryDirections } from './useHistoryDirections';

const IS_MAC = window.desktop?.platform === 'darwin';

const SHORTCUTS = IS_MAC ? { back: 'mod+[', forward: 'mod+]' } : { back: 'alt+left', forward: 'alt+right' };

const goBack = () => history.back();
const goForward = () => history.forward();

/** Browsers have these themselves. */
const useHistoryShortcuts = () => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isOurs = IS_MAC ? event.metaKey && !event.altKey : event.altKey && !event.ctrlKey;

      if (!isOurs || event.shiftKey) {
        return;
      }

      if (event.key === (IS_MAC ? '[' : 'ArrowLeft')) {
        event.preventDefault();
        goBack();
      } else if (event.key === (IS_MAC ? ']' : 'ArrowRight')) {
        event.preventDefault();
        goForward();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
};

export const HistoryButtons = () => {
  const { canGoBack, canGoForward } = useHistoryDirections();

  useHistoryShortcuts();

  return (
    <div className={styles.buttons}>
      <HistoryButton
        icon={ArrowLargeLeftIcon}
        label={intl.string(t.NAV_GO_BACK)}
        shortcut={SHORTCUTS.back}
        isDisabled={!canGoBack}
        onClick={goBack}
      />

      <HistoryButton
        icon={ArrowLargeRightIcon}
        label={intl.string(t.NAV_GO_FORWARD)}
        shortcut={SHORTCUTS.forward}
        isDisabled={!canGoForward}
        onClick={goForward}
      />
    </div>
  );
};
