import type { StoreApi } from 'zustand/vanilla';
import { ReadStateType } from '@core/constants';
import { isEqual } from '@core/lib';
import type { PermissionReader } from '@core/permissions';
import type { ChannelUnread } from '@core/types';
import type { UnreadReader } from '@core/unreads';
import type { ChannelsState } from './channels';
import { createDerivedStore } from './createDerivedStore';
import type { CurrentUserState } from './currentUser';
import type { FeatureReadStatesState } from './featureReadStates';
import type { GuildsState } from './guilds';
import type { GuildSettingsState } from './guildSettings';
import type { MembersState } from './members';
import type { ReadStatesState } from './readStates';
import type { UserSettingsState } from './userSettings';
import type { ViewedRolesState } from './viewedRoles';

export interface GuildUnread {
  isUnread: boolean;
  mentionCount: number;

  /** None of the counted messages mention the user. */
  isLowImportance: boolean;

  hasUnreadEvents: boolean;

  /** Channels and joined threads with something new, by id. */
  channels: Record<string, ChannelUnread>;
}

export interface GuildUnreadsState {
  /** By server id. */
  unreads: Record<string, GuildUnread>;
}

interface UsedStores {
  currentUser: StoreApi<CurrentUserState>;
  guilds: StoreApi<GuildsState>;
  members: StoreApi<MembersState>;
  channels: StoreApi<ChannelsState>;
  guildSettings: StoreApi<GuildSettingsState>;
  userSettings: StoreApi<UserSettingsState>;
  viewedRoles: StoreApi<ViewedRolesState>;
  readStates: StoreApi<ReadStatesState>;
  featureReadStates: StoreApi<FeatureReadStatesState>;
}

interface Readers {
  unreads: UnreadReader;
  permissions: PermissionReader;
}

const haveSameItems = (a: unknown[] | undefined, b: unknown[]) => b.every((item, index) => a?.[index] === item);

const sumUp = (channels: Record<string, ChannelUnread>, hasUnreadEvents: boolean): GuildUnread => {
  const all = Object.values(channels);
  const mentioned = all.filter(({ mentionCount }) => mentionCount > 0);

  return {
    isUnread: hasUnreadEvents || all.some(({ isUnreadInGuild }) => isUnreadInGuild),
    mentionCount: mentioned.reduce((sum, { mentionCount }) => sum + mentionCount, 0),
    isLowImportance: mentioned.length > 0 && mentioned.every(({ isLowImportance }) => isLowImportance),
    hasUnreadEvents,
    channels,
  };
};

/**
 * What the server list and channel list show. It follows the other stores and looks at as little as it can: at one
 * channel for a message, and at all channels of a server only when something about that server changed.
 */
export const createGuildUnreadsStore = (
  {
    currentUser,
    guilds,
    members,
    channels,
    guildSettings,
    userSettings,
    viewedRoles,
    readStates,
    featureReadStates,
  }: UsedStores,
  { unreads, permissions }: Readers,
): StoreApi<GuildUnreadsState> => {
  /** What the unreads of a server were calculated from. */
  const sources = new Map<string, unknown[]>();

  /** Channels whose read state changed. Null when it can be any of them. */
  let changedIds: string[] | null = null;

  const getEvents = (guildId: string) => featureReadStates.getState().features[ReadStateType.GuildEvent]?.[guildId];

  const getSources = (guildId: string) => {
    const { user } = currentUser.getState();
    const { settings, accountFlags } = guildSettings.getState();
    const { member, isViewingAsRoles } = permissions.getViewer(guildId);

    return [
      guilds.getState().guilds[guildId],
      channels.getState().byGuild[guildId],
      settings[guildId],
      accountFlags,
      userSettings.getState().settings?.guilds,
      getEvents(guildId),
      member,
      isViewingAsRoles,
      user?.nsfw_allowed,
      user?.mfa_enabled,
    ];
  };

  const readChannel = (channelId: string) => {
    const channel = channels.getState().channels[channelId];
    const unread = channel && unreads.getUnread(channel, readStates.getState().readStates.get(channelId));

    return unread && (unread.hasNewMessages || unread.mentionCount > 0) ? unread : undefined;
  };

  /** `known` are the channels that aren't looked at again. */
  const calculateGuild = (
    guildId: string,
    previous: GuildUnread | undefined,
    channelIds: string[],
    known: Record<string, ChannelUnread>,
  ) => {
    const next = { ...known };

    for (const id of channelIds) {
      const unread = readChannel(id);

      if (unread) {
        const last = previous?.channels[id];

        next[id] = last && isEqual(last, unread) ? last : unread;
      } else {
        delete next[id];
      }
    }

    const hasUnreadEvents = unreads.hasUnreadEvents(guildId, getEvents(guildId));
    const ids = Object.keys(next);

    const isUnchanged =
      previous?.hasUnreadEvents === hasUnreadEvents &&
      ids.length === Object.keys(previous.channels).length &&
      ids.every((id) => previous.channels[id] === next[id]);

    return isUnchanged ? previous : sumUp(next, hasUnreadEvents);
  };

  const updateGuild = (guildId: string, previous: GuildUnread | undefined, changedInGuild: string[]) => {
    const current = getSources(guildId);

    if (!previous || changedIds === null || !haveSameItems(sources.get(guildId), current)) {
      sources.set(guildId, current);

      return calculateGuild(guildId, previous, Object.keys(channels.getState().byGuild[guildId] ?? {}), {});
    }

    return changedInGuild.length > 0 ? calculateGuild(guildId, previous, changedInGuild, previous.channels) : previous;
  };

  const calculate = ({ unreads: previous }: GuildUnreadsState): GuildUnreadsState => {
    const all = channels.getState().channels;
    const changedByGuild = Map.groupBy(new Set(changedIds), (id) => all[id]?.guild_id);
    const guildIds = Object.keys(guilds.getState().guilds);

    const next = Object.fromEntries(
      guildIds.map((id) => [id, updateGuild(id, previous[id], changedByGuild.get(id) ?? [])]),
    );

    const hasLeft = Object.keys(previous).length !== guildIds.length;

    changedIds = [];

    for (const id of [...sources.keys()].filter((known) => !(known in next))) {
      sources.delete(id);
    }

    return hasLeft || guildIds.some((id) => next[id] !== previous[id]) ? { unreads: next } : { unreads: previous };
  };

  readStates.subscribe(({ changedIds: changed }) => {
    changedIds = changed && changedIds && [...changedIds, ...changed];
  });

  return createDerivedStore<GuildUnreadsState>(
    [currentUser, guilds, members, channels, guildSettings, userSettings, viewedRoles, readStates, featureReadStates],
    { unreads: {} },
    calculate,
  );
};
