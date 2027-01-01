import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { InboxSpinner } from './InboxSpinner';
import styles from './MoreMessages.module.css';

interface MoreMessagesProps {
  isLoading: boolean;
  hasMore: boolean;
  onLoad: () => void;
}

/** The end of a list with pages. They also load by scrolling there. */
export const MoreMessages = ({ isLoading, hasMore, onLoad }: MoreMessagesProps) => {
  if (isLoading) {
    return <InboxSpinner />;
  }

  return (
    hasMore && (
      <div className={styles.more}>
        <Button variant="secondary" size="sm" fullWidth text={intl.string(t.LOAD_MORE_MESSAGES)} onClick={onLoad} />
      </div>
    )
  );
};
