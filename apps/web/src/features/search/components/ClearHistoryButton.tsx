import { intl, t } from '@discord/i18n';
import { Clickable, Tooltip, TrashIcon } from 'discord-mana';
import { clearHistory } from '@/features/search/lib/searchHistory';
import styles from './SearchPopout.module.css';

export const ClearHistoryButton = ({ historyId }: { historyId: string }) => {
  const label = intl.string(t.SEARCH_CLEAR_HISTORY);

  return (
    <Tooltip asContainer text={label} position="left">
      <Clickable className={styles.clearHistory} aria-label={label} onClick={() => clearHistory(historyId)}>
        <TrashIcon size="sm" color="currentColor" />
      </Clickable>
    </Tooltip>
  );
};
