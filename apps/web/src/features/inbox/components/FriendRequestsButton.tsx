import { intl, t } from '@discord/i18n';
import { Clickable, FriendsIcon, NumberBadge, tokens, Tooltip } from 'discord-mana';
import { useLocation } from 'wouter';
import { setFriendsTab } from '@/features/friends';
import { useFriendRequestCount } from '@/shared/hooks/useFriendRequestCount';
import { closeInbox } from '@/shared/lib/inbox';
import { getChannelPath } from '@/shared/lib/routes';
import styles from './FriendRequestsButton.module.css';

export const FriendRequestsButton = () => {
  const count = useFriendRequestCount();
  const [, navigate] = useLocation();
  const label = intl.string(t.VIEW_FRIEND_REQUESTS);

  const open = () => {
    setFriendsTab('pending');
    navigate(getChannelPath(null));
    closeInbox();
  };

  return (
    <Tooltip text={label} asContainer>
      <Clickable className={styles.button} aria-label={`${label}, ${count}`} onClick={open}>
        <FriendsIcon size="xs" color="currentColor" />

        {count > 0 && (
          <NumberBadge count={count} color={tokens.colors.BACKGROUND_MOD_STRONG.css} className={styles.count} />
        )}
      </Clickable>
    </Tooltip>
  );
};
