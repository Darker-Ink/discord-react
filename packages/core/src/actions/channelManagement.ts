import type { APIGuildForumTag, APIOverwrite, ChannelType, RESTPatchAPIChannelJSONBody } from 'discord-api-types/v10';
import { Routes } from '@core/constants';
import type { RawChannel } from '@core/gateway/normalize';
import type { Channel } from '@core/types';
import type { ActionContext } from './context';

export interface NewChannel extends Pick<
  Channel,
  'topic' | 'nsfw' | 'position' | 'bitrate' | 'user_limit' | 'rate_limit_per_user'
> {
  name: string;
  type: ChannelType;
  parent_id?: string | null;
  permission_overwrites?: APIOverwrite[];
}

export type NewForumTag = Pick<APIGuildForumTag, 'name'> & Partial<Omit<APIGuildForumTag, 'id'>>;

/** Channels that stay as they are can be left out. */
export interface ChannelMove {
  id: string;
  position?: number;
  parent_id?: string | null;

  /** Takes over the permissions of the new category. */
  lock_permissions?: boolean;
}

/** Discord wants only one of them. */
const toTagBody = ({ emoji_id: emojiId, emoji_name: emojiName, ...tag }: NewForumTag) => ({
  ...tag,
  emoji_id: emojiId,
  emoji_name: emojiId ? undefined : emojiName,
});

/** Making channels in servers and changing them. The gateway tells about the changes. */
export const createChannelManagementActions = ({ rest, dispatcher, stores }: ActionContext) => {
  /** Right after the request, so that the next one is made from what's there now. */
  const changeOverwrites = (channelId: string, change: (overwrites: APIOverwrite[]) => APIOverwrite[]) => {
    const channel = stores.channels.getState().channels[channelId];

    if (channel) {
      dispatcher.dispatch('CHANNEL_UPDATE', {
        ...channel,
        permission_overwrites: change(channel.permission_overwrites ?? []),
      });
    }
  };

  return {
    /** For ones the client doesn't have, like old threads. */
    fetch: (channelId: string) => rest.get<Channel>(Routes.channels.root(channelId)),

    create: async (guildId: string, channel: NewChannel) => {
      const created = await rest.post<Channel>(Routes.guilds.channels(guildId), { body: channel });

      // So that it can be opened right away.
      dispatcher.dispatch('CHANNEL_CREATE', { ...created, guild_id: guildId });

      return created;
    },

    /** Also for threads and group DMs. */
    update: async (channelId: string, changes: RESTPatchAPIChannelJSONBody, reason?: string) => {
      const updated = await rest.patch<RawChannel>(Routes.channels.root(channelId), { body: changes, reason });

      dispatcher.dispatch('CHANNEL_UPDATE', updated);

      return updated;
    },

    /** Also for threads. */
    delete: (channelId: string) => rest.delete(Routes.channels.root(channelId)),

    move: (guildId: string, moves: ChannelMove[]) => rest.patch(Routes.guilds.channels(guildId), { body: moves }),

    /** `type` is 0 for a role and 1 for a member. */
    setOverwrite: async (channelId: string, { id, type, allow, deny }: APIOverwrite) => {
      await rest.put(Routes.channels.overwrite(channelId, id), { body: { id, type, allow, deny } });

      changeOverwrites(channelId, (others) => [
        ...others.filter((other) => other.id !== id),
        { id, type, allow, deny },
      ]);
    },

    deleteOverwrite: async (channelId: string, overwriteId: string) => {
      await rest.delete(Routes.channels.overwrite(channelId, overwriteId));
      changeOverwrites(channelId, (others) => others.filter(({ id }) => id !== overwriteId));
    },

    /** The text under a voice channel. */
    setVoiceStatus: (channelId: string, status: string) => {
      return rest.put(Routes.channels.voiceStatus(channelId), { body: { status } });
    },

    /** Posts of the announcement channel show up in the other one. */
    follow: (channelId: string, targetChannelId: string) => {
      return rest.post(Routes.channels.followers(channelId), { body: { webhook_channel_id: targetChannelId } });
    },

    getFollowerStats: (channelId: string) => {
      return rest.get<{ guilds_following: number } | undefined>(Routes.channels.followerStats(channelId));
    },

    createTag: (channelId: string, tag: NewForumTag) => {
      return rest.post<RawChannel>(Routes.channels.tags(channelId), { body: toTagBody(tag) });
    },

    updateTag: (channelId: string, tagId: string, tag: NewForumTag) => {
      return rest.put<RawChannel>(Routes.channels.tag(channelId, tagId), { body: toTagBody(tag) });
    },

    deleteTag: (channelId: string, tagId: string) => rest.delete(Routes.channels.tag(channelId, tagId)),

    /** Ends the connection to a game's lobby. */
    unlinkLobby: (channelId: string) => rest.delete(Routes.channels.linkedLobby(channelId)),
  };
};
