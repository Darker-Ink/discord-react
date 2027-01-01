import { InviteTargetType } from 'discord-api-types/v10';
import { toLoaded, updateLoaded, type Loadable } from '@core/lib';
import type { Invite, ManagedInvite } from '@core/types';
import { createEventStore } from './createEventStore';

export interface InvitesState {
  /** By the key in the link, see `parseInviteKey`. */
  invites: Record<string, Loadable<Invite>>;

  /** The key of the last invite that was seen for each server. */
  keysByGuild: Record<string, string>;

  /** Keys of invites that are being used at the moment. */
  acceptingKeys: string[];

  /** The user's own plain invite for a channel, by channel id. It's used again for the next person. */
  channelInvites: Record<string, ManagedInvite>;

  /** Invites to be friends with the user. */
  friendInvites: Loadable<ManagedInvite[]>;
}

const EMPTY: InvitesState = {
  invites: {},
  keysByGuild: {},
  acceptingKeys: [],
  channelInvites: {},
  friendInvites: { isLoading: false },
};

const setInvite = ({ invites, keysByGuild }: InvitesState, key: string, invite: Loadable<Invite>) => {
  const guildId = invite.value?.guild?.id;

  return {
    invites: { ...invites, [key]: invite },
    keysByGuild: guildId ? { ...keysByGuild, [guildId]: key } : keysByGuild,
  };
};

/** Ones for a stream or an app are only good for that. */
const isPlain = ({ target_type: type }: Invite) => {
  return type !== InviteTargetType.Stream && type !== InviteTargetType.EmbeddedApplication;
};

const withoutKey = (keys: string[], removed: string) => keys.filter((key) => key !== removed);

export const createInvitesStore = createEventStore<InvitesState>({
  initialState: EMPTY,
  handlers: {
    READY: (state) => ({ channelInvites: {}, friendInvites: { ...state.friendInvites, loadedAt: 0 } }),

    INVITE_CHANGE: (state, { key, invite }) => setInvite(state, key, invite),

    INVITE_ACCEPT_START: ({ acceptingKeys }, { key }) => ({ acceptingKeys: [...acceptingKeys, key] }),
    INVITE_ACCEPT_FAILED: ({ acceptingKeys }, { key }) => ({ acceptingKeys: withoutKey(acceptingKeys, key) }),

    INVITE_ACCEPTED: (state, { key, invite }) => ({
      ...setInvite(state, key, toLoaded({ ...state.invites[key]?.value, ...invite })),
      acceptingKeys: withoutKey(state.acceptingKeys, key),
    }),

    INVITE_CREATED: (state, { channelId, invite }) => ({
      ...setInvite(state, invite.code, toLoaded<Invite>(invite)),

      channelInvites: isPlain(invite) ? { ...state.channelInvites, [channelId]: invite } : state.channelInvites,
    }),

    INVITE_REVOKED: ({ invites, channelInvites, friendInvites }, { code }) => ({
      invites: Object.fromEntries(Object.entries(invites).filter(([key]) => key.split('?')[0] !== code)),
      channelInvites: Object.fromEntries(Object.entries(channelInvites).filter(([, invite]) => invite.code !== code)),

      friendInvites: updateLoaded({ friendInvites }, 'friendInvites', (list) => {
        return list.filter((invite) => invite.code !== code);
      }).friendInvites,
    }),

    FRIEND_INVITES_CHANGE: (_state, { invites }) => ({ friendInvites: invites }),

    CHANNEL_DELETE: (state, { id }) => {
      const { [id]: removed, ...channelInvites } = state.channelInvites;

      return removed ? { channelInvites } : state;
    },

    LOGOUT: () => EMPTY,
  },
});
