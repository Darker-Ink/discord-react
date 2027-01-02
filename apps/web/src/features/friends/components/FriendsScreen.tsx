import { ActiveNow } from '@/features/active-now';
import { RelationshipType } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { layout } from '@discord/settings';
import { useEffect, useId } from 'react';
import { setFriendsTab, useFriendsTab } from '@/features/friends/lib/friendsTab';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { AddFriend } from './AddFriend';
import { FriendsHeader } from './FriendsHeader';
import styles from './FriendsScreen.module.css';
import { PeopleList } from './PeopleList';

const GAME_LISTS = ['friends', 'incoming', 'outgoing', 'spam', 'ignoredRequests'] as const;

/** What's at /channels/@me: everyone the user knows, and what they're doing. */
export const FriendsScreen = () => {
  const titleId = useId();
  const panelId = useId();
  const tab = useFriendsTab();
  const hasActiveNow = layout.use('activeNow');

  const hasGamePeople = useClientStore('gameFriends', (state) => GAME_LISTS.some((list) => state[list].length > 0));

  // Not from the friends store, which is filled a moment after the page first shows.
  const isAlone = useClientStore('relationships', ({ relationships }) => {
    return !Object.values(relationships).some(({ type }) => type !== RelationshipType.None);
  });

  usePageTitle({ location: intl.string(t.FRIENDS) });

  useEffect(() => {
    if (isAlone && !hasGamePeople) {
      setFriendsTab('add');
    }
  }, [isAlone, hasGamePeople]);

  return (
    <main className={styles.screen} aria-label={intl.string(t.FRIENDS)}>
      <FriendsHeader titleId={titleId} panelId={panelId} />

      <div className={styles.body}>
        <div id={panelId} className={styles.people} role="tabpanel" tabIndex={-1}>
          {tab === 'add' ? <AddFriend /> : <PeopleList key={tab} tab={tab} />}
        </div>

        {hasActiveNow && <ActiveNow />}
      </div>
    </main>
  );
};
