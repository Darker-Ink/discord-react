import { createStore } from 'zustand/vanilla';
import { client } from '@/shared/lib/client';

/** The friends that the server didn't say anything about yet, by the id of the server. */
export const unansweredFriendsStore = createStore<Record<string, string[]>>(() => ({}));

const askedFriends = new Map<string, Set<string>>();

const forget = () => {
  askedFriends.clear();
  unansweredFriendsStore.setState({}, true);
};

client.subscribe('READY', forget);
client.subscribe('LOGOUT', forget);

client.subscribe('GUILD_MEMBERS_CHUNK', ({ guild_id: guildId, members, not_found: missing = [] }) => {
  const answered = new Set([...missing, ...members.map(({ user }) => user?.id)]);

  unansweredFriendsStore.setState((unanswered) => {
    return guildId in unanswered ? { [guildId]: unanswered[guildId].filter((id) => !answered.has(id)) } : unanswered;
  });
});

/** Asks which friends are in the server, once for each. They arrive in the members store. */
export const loadFriendMembers = (guildId: string, friendIds: string[]) => {
  const known = client.stores.members.getState().members[guildId] ?? {};
  const asked = askedFriends.get(guildId) ?? new Set();
  const wanted = friendIds.filter((id) => !(id in known) && !asked.has(id));

  if (wanted.length === 0) {
    return;
  }

  askedFriends.set(guildId, new Set([...asked, ...wanted]));

  unansweredFriendsStore.setState((unanswered) => ({
    [guildId]: [...(unanswered[guildId] ?? []), ...wanted],
  }));

  client.members.refresh(guildId, wanted);
};
