import {
  ActivityType,
  isBlockedOrIgnored,
  isSpotifyActivity,
  ME,
  Permissions,
  RelationshipType,
  type Activity,
  type Channel,
  type Guild,
  type User,
  type VoiceState,
} from '@discord/core';
import { client } from '@/shared/lib/client';

export interface PartyVoice {
  channel: Channel;
  guild: Guild;
  userIds: string[];
}

export interface PartyGame {
  activity: Activity;

  /** Whose activity it is. */
  user: User;

  /** Everyone who plays it. */
  userIds: string[];

  startedAt: number;
}

/** A card: friends who are in a voice channel or a game together, or one of them alone. */
export interface Party {
  id: string;

  /** Friends first. */
  users: User[];
  
friends: User[];
  voice: PartyVoice | null;

  /** Who shares their screen. */
  streamers: User[];

  games: PartyGame[];
}

const { channels, guilds, presences, relationships, users, voiceStates, widgetConfigs } = client.stores;

const getUser = (id: string) => users.getState().users[id];

const getActivity = (userId: string) => {
  return presences.getState().presences[userId]?.activities?.find(({ type }) => type !== ActivityType.Custom);
};

/** Only in servers, and where the user can see it. */
const findVoiceState = (userId: string): VoiceState | undefined => {
  const states = voiceStates.getState().voiceStates;
  const guildId = Object.keys(states).find((id) => id !== ME && states[id]?.[userId]);
  const state = guildId ? states[guildId]?.[userId] : undefined;

  return state && client.permissions.getChannel(state.channel_id) & Permissions.ViewChannel ? state : undefined;
};

/** What tells games apart. Null for what isn't shown, like a game that Discord doesn't know. */
const getGameId = (activity: Activity) => {
  if (isSpotifyActivity(activity)) {
    return 'spotify';
  }

  if (activity.application_id) {
    return widgetConfigs.getState().applications[activity.application_id] ? activity.application_id : null;
  }

  return activity.type === ActivityType.Streaming && activity.url ? activity.url : null;
};

const getPartyKey = (userId: string) => {
  const channelId = findVoiceState(userId)?.channel_id;
  const gameParty = getActivity(userId)?.party?.id;

  return (channelId && `channel-${channelId}`) ?? (gameParty ? `party-${gameParty}` : `user-${userId}`);
};

const getVoice = (userId: string): PartyVoice | null => {
  const state = findVoiceState(userId);
  const channel = channels.getState().channels[state?.channel_id ?? ''];
  const guild = guilds.getState().guilds[channel?.guild_id ?? ''];

  if (!channel || !guild || channel.id === guild.afk_channel_id) {
    return null;
  }

  const states = Object.values(voiceStates.getState().voiceStates[guild.id] ?? {});

  return {
    channel,
    guild,
    userIds: states.filter(({ channel_id: channelId }) => channelId === channel.id).map(({ user_id: id }) => id),
  };
};

const getGames = (people: User[]): PartyGame[] => {
  const games = new Map<string, PartyGame>();

  for (const user of people) {
    const activity = getActivity(user.id);
    const gameId = activity && getGameId(activity);

    if (!activity || !gameId) {
      continue;
    }

    const game = games.get(gameId);

    if (game) {
      game.userIds.push(user.id);
    } else {
      const startedAt = Number(activity.timestamps?.start ?? activity.created_at ?? 0);

      games.set(gameId, { activity, user, userIds: [user.id], startedAt });
    }
  }

  return [...games.values()].toSorted((a, b) => b.startedAt - a.startedAt);
};

const createParty = (id: string, friends: User[]): Party => {
  const voice = getVoice(friends[0].id);
  const others = voice?.userIds.filter((userId) => !friends.some((friend) => friend.id === userId)) ?? [];
  const people = [...friends, ...others.flatMap((userId) => getUser(userId) ?? [])];

  return {
    id,
    users: people,
    friends,
    voice,
    streamers: voice ? people.filter((user) => findVoiceState(user.id)?.self_stream) : [],
    games: getGames(people),
  };
};

/** Parties first, then screens, voice channels, games and music. Lower is higher up. */
const getRank = ({ users: people, streamers, voice, games }: Party) => [
  people.length > 1 ? 0 : 1,
  streamers.length > 0 ? 0 : 1,
  voice ? 0 : 1,
  games.length > 0 ? 0 : 1,
  games.some(({ activity }) => isSpotifyActivity(activity)) ? 1 : 0,
];

const compareParties = (a: Party, b: Party) => {
  const other = getRank(b);

  const difference = getRank(a)
    .map((rank, index) => rank - other[index])
    .find((value) => value !== 0);

  return difference ?? a.friends[0].username.localeCompare(b.friends[0].username);
};

const isShown = ({ users: people, voice, games }: Party) => {
  const state = relationships.getState();

  return (voice !== null || games.length > 0) && !people.some(({ id }) => isBlockedOrIgnored(state, id));
};

/** What friends do at the moment. */
export const getParties = (): Party[] => {
  const friends = Object.values(relationships.getState().relationships).flatMap(({ id, type }) => {
    const user = type === RelationshipType.Friend ? getUser(id) : undefined;

    return user && !user.bot ? [user] : [];
  });

  return [...Map.groupBy(friends, ({ id }) => getPartyKey(id))]
    .map(([key, members]) => createParty(key, members))
    .filter(isShown)
    .toSorted(compareParties);
};

/** The apps of what friends do, for their names and icons. */
export const getPlayedAppIds = () => {
  return Object.values(relationships.getState().relationships).flatMap(({ id, type }) => {
    return (type === RelationshipType.Friend && getActivity(id)?.application_id) || [];
  });
};
