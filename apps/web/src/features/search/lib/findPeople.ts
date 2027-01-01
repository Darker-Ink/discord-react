import { isBlockedOrIgnored, type SearchPlace, type User } from '@discord/core';
import { client } from '@/shared/lib/client';
import { getMatchScore } from '@/shared/lib/matchScore';

const { channels, currentUser, members, messages, relationships, search, users } = client.stores;

const isKnown = (user: User | undefined): user is User => user !== undefined;

const getUsers = (ids: string[]) => ids.map((id) => users.getState().users[id]).filter(isKnown);

/** The last ones to write in the open channel, and who was found before. */
const getRecentPeople = (guildId: string, channelId: string) => {
  const history = messages.getState().histories[channelId]?.messages ?? [];
  const found = search.getState().searches[guildId]?.messages ?? [];
  const people = [...history.toReversed(), ...found].filter((message) => !message.webhook_id);

  return getUsers([...new Set(people.map(({ author }) => author.id))]);
};

const getRecipients = (channelIds: string[]) => {
  const ids = channelIds.flatMap((id) => channels.getState().channels[id]?.recipient_ids ?? []);

  return getUsers([...new Set([...ids, currentUser.getState().user?.id ?? ''])]);
};

const getCandidates = (place: SearchPlace, pickedChannelIds: string[]) => {
  switch (place.type) {
    case 'guild':
      return getUsers(Object.keys(members.getState().members[place.id] ?? {}));

    case 'channel':
      return getRecipients([place.id]);

    case 'directMessages':
      return pickedChannelIds.length > 0 ? getRecipients(pickedChannelIds) : Object.values(users.getState().users);
  }
};

interface FindPeopleOptions {
  place: SearchPlace;

  /** The one that's open. */
  channelId: string;

  /** DMs that the search is only in. */
  pickedChannelIds?: string[];

  limit: number;
}

/** People to put behind `from:` and `mentions:`. */
export const findPeople = (query: string, { place, channelId, pickedChannelIds = [], limit }: FindPeopleOptions) => {
  const isShown = ({ id }: User) => !isBlockedOrIgnored(relationships.getState(), id);

  if (place.type === 'guild' && !query) {
    return getRecentPeople(place.id, channelId).filter(isShown).slice(0, limit);
  }

  const nicknames = place.type === 'guild' ? members.getState().members[place.id] : undefined;
  const text = query.replace(/^@/, '');

  const getNames = ({ id, username, global_name: name }: User) => {
    return [username, name, nicknames?.[id]?.nick].filter((value) => typeof value === 'string');
  };

  return getCandidates(place, pickedChannelIds)
    .filter(isShown)
    .map((user) => ({
      user,
      score: Math.max(...getNames(user).map((name) => getMatchScore(name, text))),
      name: user.global_name ?? user.username,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, limit)
    .map(({ user }) => user);
};
