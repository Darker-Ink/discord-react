import { intl, t } from '@discord-react/intl';
import { AccessibilityAnnouncer } from 'discord-mana';
import { useEffect, useRef } from 'react';
import type { FriendsTab } from '@/features/friends/lib/friendsTab';
import { useClientStore } from '@/shared/hooks/useClientStore';

export interface TabItem {
  id: FriendsTab;
  label: string;

  /** What screen readers say when it's more than the label. */
  description?: string;

  count?: number;
}

/** Tells screen readers about tabs that appear while the page is open. */
const useTabAnnouncements = (tabs: TabItem[]) => {
  const knownRef = useRef<Set<FriendsTab> | null>(null);
  const shown = tabs.map(({ id }) => id).join();

  useEffect(() => {
    for (const { id, label } of tabs) {
      if (knownRef.current && !knownRef.current.has(id)) {
        AccessibilityAnnouncer.announce(
          intl.formatToPlainString(t.A11Y_ANNOUNCEMENT_FRIENDS_TAB_ADDED, { tabName: label }),
          'polite',
        );
      }
    }

    knownRef.current = new Set(tabs.map(({ id }) => id));

    // eslint-disable-next-line react-hooks/exhaustive-deps -- the labels don't matter.
  }, [shown]);
};

/** The tabs that have someone in them, and the one to add a friend. */
export const useFriendsTabs = (): TabItem[] => {
  const hasOnline = useClientStore('friends', ({ online }) => online.length > 0);
  const hasFriends = useClientStore('friends', ({ friends }) => friends.length > 0);
  const incomingCount = useClientStore('friends', ({ incoming }) => incoming.length);
  const suggestionCount = useClientStore('friendSuggestions', ({ count }) => count);

  const hasRequests = useClientStore('friends', ({ incoming, outgoing, spam, ignoredRequests }) => {
    return [incoming, outgoing, spam, ignoredRequests].some(({ length }) => length > 0);
  });

  const tabs: TabItem[] = [
    ...(hasOnline ? [{ id: 'online' as const, label: intl.string(t.FRIENDS_SECTION_ONLINE) }] : []),
    ...(hasFriends ? [{ id: 'all' as const, label: intl.string(t.FRIENDS_SECTION_ALL) }] : []),

    ...(hasRequests
      ? [
          {
            id: 'pending' as const,
            label: intl.string(t.FRIENDS_SECTION_PENDING),
            description: intl.formatToPlainString(t.FRIENDS_SECTION_PENDING_WITH_COUNT, { count: incomingCount }),
            count: incomingCount,
          },
        ]
      : []),

    ...(suggestionCount > 0
      ? [
          {
            id: 'suggestions' as const,
            label: intl.string(t.FRIENDS_SECTION_SUGGESTIONS),
            description: intl.formatToPlainString(t.FRIENDS_SECTION_SUGGESTIONS_WITH_COUNT, { count: suggestionCount }),
            count: suggestionCount,
          },
        ]
      : []),

    { id: 'add', label: intl.string(t.FRIENDS_SECTION_ADD_FRIEND) },
  ];

  useTabAnnouncements(tabs);

  return tabs;
};
