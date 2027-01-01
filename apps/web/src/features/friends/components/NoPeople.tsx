import { intl, t } from '@discord/i18n';
import { Button, Text } from 'discord-mana';
import { useHasPeople } from '@/features/friends/hooks/useHasPeople';
import type { PeopleTab } from '@/features/friends/hooks/usePeople';
import { setFriendsTab } from '@/features/friends/lib/friendsTab';
import { friendModals } from '@/features/friends/modals';
import styles from './NoPeople.module.css';

const MESSAGES = {
  online: t.FRIENDS_EMPTY_STATE_ONLINE_REFRESH,
  all: t.FRIENDS_EMPTY_STATE_ALL_REFRESH,
  pending: t.FRIENDS_EMPTY_STATE_PENDING_REFRESH,
  suggestions: t.FRIENDS_EMPTY_STATE_SUGGESTIONS_REFRESH,
  search: t.FRIEND_REQUEST_NO_RESULTS_FOUND_REFRESH,
};

/** What's in a tab without anyone, or when the search finds nobody. */
export const NoPeople = ({ reason }: { reason: PeopleTab | 'search' }) => {
  const hasOtherRequests = useHasPeople(['spam', 'ignoredRequests']);

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <Text className={styles.text} variant="body-md/normal" color="text-muted">
          {intl.string(MESSAGES[reason])}
        </Text>

        {reason === 'all' && <Button text={intl.string(t.ADD_FRIEND)} onClick={() => setFriendsTab('add')} />}

        {reason === 'pending' && hasOtherRequests && (
          <Button
            variant="secondary"
            size="sm"
            text={intl.string(t.FRIEND_REQUESTS_VIEW_SPAM_REQUESTS)}
            onClick={() => void friendModals.otherRequests.open()}
          />
        )}
      </div>
    </div>
  );
};
