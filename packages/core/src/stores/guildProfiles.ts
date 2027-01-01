import { omit, toLoaded, updateLoaded, type Loadable } from '@core/lib';
import type { GuildProfile } from '@core/types';
import { createEventStore } from './createEventStore';

export interface GuildProfilesState {
  /** What people who may not be in a server see of it, by server id. */
  profiles: Record<string, Loadable<GuildProfile>>;
}

const addProfile = ({ profiles }: GuildProfilesState, profile: GuildProfile | null | undefined) => ({
  profiles: profile ? { ...profiles, [profile.id]: toLoaded(profile) } : profiles,
});

export const createGuildProfilesStore = createEventStore<GuildProfilesState>({
  initialState: { profiles: {} },
  handlers: {
    GUILD_PROFILE_CHANGE: ({ profiles }, { guildId, profile }) => ({ profiles: { ...profiles, [guildId]: profile } }),

    INVITE_CHANGE: (state, { invite }) => addProfile(state, invite.value?.profile),
    MEMBER_VERIFICATION_CHANGE: (state, { form }) => addProfile(state, form.value?.profile),

    GUILD_UPDATE: ({ profiles }, { id, name, icon, description, discovery_splash: splash }) => ({
      profiles: updateLoaded(profiles, id, (profile) => ({
        ...profile,
        name,
        icon_hash: icon,
        description: description ?? '',
        custom_banner_hash: splash,
      })),
    }),

    GUILD_DELETE: (state, { id, unavailable }) => (unavailable ? state : { profiles: omit(state.profiles, id) }),
    LOGOUT: () => ({ profiles: {} }),
  },
});
