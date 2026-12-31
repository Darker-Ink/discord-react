import { getOwnPresence } from '@discord-react/core';
import { isNonUserBot, type APIProfileUser, type APIUserProfile, type UserProfileDataProps } from 'discord-mana';
import { useEffect, useMemo } from 'react';
import { useStore } from 'zustand';
import { getProfileKey, loadProfile, profileStore } from '@/features/user-profile/lib/profileStore';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser, useGuild } from '@/shared/hooks/useEntities';
import { useVisibleUserParts } from '@/shared/hooks/useVisibleUser';
import { getVisibleUser, type VisibleUserParts } from '@/shared/lib/visibleUser';

/** Without what's turned off in the settings. */
const getVisibleProfile = (profile: APIUserProfile, parts: VisibleUserParts): APIUserProfile => {
  const { user, guild_member: member } = profile;

  return {
    ...profile,
    user: getVisibleUser(user, parts),
    guild_member: member && !parts.avatarDecorations ? { ...member, avatar_decoration_data: null } : member,
  };
};

const usePresence = (userId: string) => {
  const isCurrentUser = useCurrentUser()?.id === userId;
  const presence = useClientStore('presences', ({ presences }) => presences[userId]);
  const settings = useClientStore('userSettings', (state) => (isCurrentUser ? state.settings : null));

  return useMemo(() => (isCurrentUser ? getOwnPresence(settings) : presence), [isCurrentUser, settings, presence]);
};

/** What a profile shows of someone. It loads the rest of it, and is without that until then. */
export const useProfileData = (user: APIProfileUser, guildId: string | null) => {
  const { id: userId } = user;
  const isWebhook = isNonUserBot(user);
  const parts = useVisibleUserParts();
  const guild = useGuild(guildId);
  const presence = usePresence(userId);
  const relationship = useClientStore('relationships', ({ relationships }) => relationships[userId]);
  const profile = useStore(profileStore, (profiles) => profiles[getProfileKey(userId, guildId)]);

  useEffect(() => {
    if (!isWebhook) {
      void loadProfile(userId, guildId);
    }
  }, [userId, guildId, isWebhook]);

  return useMemo(
    () =>
      ({
        profile: profile ? getVisibleProfile(profile, parts) : null,
        presence: presence ?? { status: 'offline' },
        relationshipType: relationship?.type ?? null,
        guild: guild ? { ...guild, roles: Object.values(guild.roles) } : null,
      }) as UserProfileDataProps,
    [profile, parts, presence, relationship, guild],
  );
};
