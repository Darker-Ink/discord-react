import { intl, t } from '@discord/i18n';
import { ArrowLargeLeftIcon, ArrowLargeRightIcon } from 'discord-mana';
import { SHORTCUT_KEYS } from '@/shared/lib/shortcutKeys';
import { HistoryButton } from './HistoryButton';
import styles from './HistoryButtons.module.css';
import { useHistoryDirections } from './useHistoryDirections';

const goBack = () => history.back();
const goForward = () => history.forward();

export const HistoryButtons = () => {
  const { canGoBack, canGoForward } = useHistoryDirections();

  return (
    <div className={styles.buttons}>
      <HistoryButton
        icon={ArrowLargeLeftIcon}
        label={intl.string(t.NAV_GO_BACK)}
        shortcut={SHORTCUT_KEYS.goBack[0]}
        isDisabled={!canGoBack}
        onClick={goBack}
      />

      <HistoryButton
        icon={ArrowLargeRightIcon}
        label={intl.string(t.NAV_GO_FORWARD)}
        shortcut={SHORTCUT_KEYS.goForward[0]}
        isDisabled={!canGoForward}
        onClick={goForward}
      />
    </div>
  );
};
