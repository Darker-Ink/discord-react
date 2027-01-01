import { intl, t } from '@discord/i18n';
import { useEffect, useId } from 'react';
import { useHasPeople } from '@/features/friends/hooks/useHasPeople';
import { setFriendsTab, useFriendsTab } from '@/features/friends/lib/friendsTab';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { ActiveNow } from './ActiveNow';
import { AddFriend } from './AddFriend';
import { FriendsHeader } from './FriendsHeader';
import styles from './FriendsScreen.module.css';
import { PeopleList } from './PeopleList';

/** What's at /channels/@me: everyone the user knows, and what they're doing. */
export const FriendsScreen = () => {
  const titleId = useId();
  const panelId = useId();
  const tab = useFriendsTab();

  const hasPeople = useHasPeople(['friends', 'incoming', 'outgoing', 'spam', 'ignoredRequests']);
  const hasBlocked = useClientStore('friends', ({ blocked }) => blocked.length > 0);
  const isAlone = !hasPeople && !hasBlocked;

  usePageTitle({ location: intl.string(t.FRIENDS) });

  useEffect(() => {
    if (isAlone) {
      setFriendsTab('add');
    }
  }, [isAlone]);

  return (
    <main className={styles.screen} aria-label={intl.string(t.FRIENDS)}>
      <FriendsHeader titleId={titleId} panelId={panelId} />

      <div className={styles.body}>
        <div id={panelId} className={styles.people} role="tabpanel" tabIndex={-1}>
          {tab === 'add' ? <AddFriend /> : <PeopleList key={tab} tab={tab} />}
        </div>

        <ActiveNow />
      </div>
    </main>
  );
};
