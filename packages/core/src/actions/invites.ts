import type { InviteTargetType } from 'discord-api-types/v10';
import { MINUTE, Routes } from '@core/constants';
import { parseInviteKey } from '@core/invites';
import type { AcceptedInvite, Invite, ManagedInvite } from '@core/types';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

/** Everything that's left out is as Discord wants it: a day, and as many people as want to. */
export interface InviteOptions {
  /** In seconds. 0 is forever. */
  maxAge?: number;

  /** 0 is for no limit. */
  maxUses?: number;

  /** People without a role are out again when they disconnect. */
  isTemporary?: boolean;

  /** Roles that people get with it. */
  roleIds?: string[];

  /** `InviteFlags`, like the one for guests of a voice channel. */
  flags?: number;

  targetType?: InviteTargetType | null;
  targetUserId?: string;
  targetApplicationId?: string;

  /** An invite from before. Discord gives it back when it still works and is the same. */
  code?: string | null;

  /** Makes a new one even when there's one with the same options. */
  isUnique?: boolean;
}

/** A single key, for what there's only one of. */
const FRIENDS = 'friends';

/** A `key` is what comes after the last slash of an invite link, like `abc?event=123`. */
export const createInviteActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;

  const loadFriendInvites = createLoader<ManagedInvite[]>(context, {
    get: () => stores.invites.getState().friendInvites,
    set: (_key, invites) => dispatcher.dispatch('FRIEND_INVITES_CHANGE', { invites }),
    request: () => rest.get(Routes.me.friendInvites),
    maxAge: MINUTE,
  });

  /** `inputValue` is what the user typed, when it came from a field. */
  const request = (key: string, inputValue?: string) => {
    const { code, eventId, channelId, messageId } = parseInviteKey(key);

    return rest.get<Invite>(Routes.invites.root(code), {
      query: {
        inputValue,
        with_counts: true,
        with_expiration: true,
        with_permissions: true,
        guild_scheduled_event_id: eventId,
        target_channel_id: channelId,
        target_message_id: messageId,
      },
    });
  };

  const load = createLoader<Invite>(context, {
    get: (key) => stores.invites.getState().invites[key],
    set: (key, invite) => dispatcher.dispatch('INVITE_CHANGE', { key, invite }),
    request: (key) => request(key),
  });

  return {
    /** Gets what an invite is for. Once is enough for the chat, which shows the same ones often. */
    load,

    /** Asks Discord again even when it's known, for a field that someone pasted an invite into. Rejects when it's bad. */
    lookUp: async (key: string, inputValue?: string) => {
      const value = await request(key, inputValue);

      dispatcher.dispatch('INVITE_CHANGE', { key, invite: { value, isLoading: false, loadedAt: Date.now() } });

      return value;
    },

    /** Joins with an invite. `location` is where in the app it was used. */
    accept: async (key: string, location?: string) => {
      const { eventId } = parseInviteKey(key);
      const { value } = stores.invites.getState().invites[key] ?? {};

      dispatcher.dispatch('INVITE_ACCEPT_START', { key });

      try {
        const invite = await rest.post<AcceptedInvite>(Routes.invites.root(parseInviteKey(key).code), {
          body: { session_id: stores.session.getState().sessionId },

          context: {
            location,
            location_guild_id: value?.guild?.id,
            location_channel_id: value?.channel?.id,
            location_channel_type: value?.channel?.type,
            invite_guild_scheduled_event_id: value?.guild_scheduled_event?.id ?? eventId,
          },
        });

        dispatcher.dispatch('INVITE_ACCEPTED', { key, invite });

        return invite;
      } catch (error) {
        dispatcher.dispatch('INVITE_ACCEPT_FAILED', { key });

        throw error;
      }
    },

    /** Makes an invite to a server or group DM. With the same options Discord gives back the one from before. */
    create: async (channelId: string, options: InviteOptions = {}, location?: string) => {
      const invite = await rest.post<ManagedInvite>(Routes.channels.invites(channelId), {
        body: {
          max_age: options.maxAge,
          max_uses: options.maxUses,
          temporary: options.isTemporary,
          role_ids: options.roleIds?.length ? options.roleIds : undefined,
          flags: options.flags,
          target_type: options.targetType,
          target_user_id: options.targetUserId,
          target_application_id: options.targetApplicationId,
          validate: options.code,
          unique: options.isUnique,
        },

        context: location ? { location } : undefined,
      });

      dispatcher.dispatch('INVITE_CREATED', { channelId, invite });

      return invite;
    },

    /** All of a channel, for people who manage it. */
    getForChannel: (channelId: string) => rest.get<ManagedInvite[]>(Routes.channels.invites(channelId)),

    /** All of a server, for people who manage it. */
    getForGuild: (guildId: string) => rest.get<ManagedInvite[]>(Routes.guilds.invites(guildId)),

    revoke: async (code: string, guildId?: string) => {
      await rest.delete(Routes.invites.root(code));
      dispatcher.dispatch('INVITE_REVOKED', { code, guildId });
    },

    /** Gets the links that others can send the user a friend request with. */
    loadFriendInvites: () => loadFriendInvites(FRIENDS),

    createFriendInvite: async () => {
      const invite = await rest.post<ManagedInvite>(Routes.me.friendInvites, { body: {} });

      await loadFriendInvites(FRIENDS, { force: true });

      return invite;
    },

    revokeFriendInvites: async () => {
      await rest.delete(Routes.me.friendInvites);

      dispatcher.dispatch('FRIEND_INVITES_CHANGE', {
        invites: { value: [], isLoading: false, loadedAt: Date.now() },
      });
    },
  };
};
