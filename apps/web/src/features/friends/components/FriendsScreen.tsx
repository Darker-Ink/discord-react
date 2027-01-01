import { intl, t } from '@discord-react/intl';
import { useEffect, useId } from 'react';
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

  const isAlone = useClientStore('friends', ({ friends, incoming, outgoing, spam, ignoredRequests, blocked }) => {
    return [friends, incoming, outgoing, spam, ignoredRequests, blocked].every(({ length }) => length === 0);
  });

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
