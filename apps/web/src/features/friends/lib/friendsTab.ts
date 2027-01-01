import { RelationshipType, type Relationship } from '@discord-react/core';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { client } from '@/shared/lib/client';

export type FriendsTab = 'online' | 'all' | 'pending' | 'suggestions' | 'add';

/** The tab stays open when the user comes back from a conversation. */
const store = createStore<{ tab: FriendsTab }>(() => ({ tab: 'online' }));

const getFirstTab = (relationships: Relationship[]): FriendsTab => {
  const has = (wanted: number) => relationships.some(({ type }) => type === wanted);

  if (has(RelationshipType.Friend)) {
    return 'online';
  }

  return has(RelationshipType.IncomingRequest) ? 'pending' : 'add';
};

client.subscribe('READY', ({ relationships }) => store.setState({ tab: getFirstTab(relationships) }));

export const setFriendsTab = (tab: FriendsTab) => store.setState({ tab });

export const useFriendsTab = () => useStore(store, ({ tab }) => tab);
