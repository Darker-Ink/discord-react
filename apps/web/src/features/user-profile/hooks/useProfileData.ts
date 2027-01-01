import { ME, type Member } from '@discord/core';
import { isNonUserBot, type APIProfileUser, type APIUserProfile, type UserProfileDataProps } from 'discord-mana';
import { useEffect, useMemo } from 'react';
import { useNote } from '@/features/user-profile/hooks/useNote';
import { useWidgetData } from '@/features/user-profile/hooks/useWidgetData';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild, useMember } from '@/shared/hooks/useEntities';
import { usePresence } from '@/shared/hooks/usePresence';
import { useVisibleUserParts } from '@/shared/hooks/useVisibleUser';
import { client } from '@/shared/lib/client';
import { useStreamerMode } from '@/shared/lib/streamerMode';
import { getVisibleMember, getVisibleUser, type VisibleUserParts } from '@/shared/lib/visibleUser';

/** Without what's turned off in the settings. */
const getVisibleProfile = (
  { user, guild_member: profileMember, ...profile }: APIUserProfile,
  knownMember: Member | undefined,
  parts: VisibleUserParts,
  hidesPersonalInfo: boolean,
): APIUserProfile => {
  const member = profileMember ?? (knownMember as APIUserProfile['guild_member']);

  return {
    ...profile,
    connected_accounts: hidesPersonalInfo ? [] : profile.connected_accounts,
    user: getVisibleUser(user, parts),
    guild_member: member && getVisibleMember(member, parts),
  };
};

/** What a profile shows of someone. It loads the rest of it, and is without that until then. */
export const useProfileData = (user: APIProfileUser, guildId: string | null) => {
  const { id: userId } = user;
  const isWebhook = isNonUserBot(user);
  const parts = useVisibleUserParts();
  const guild = useGuild(guildId);
  const member = useMember(guildId, userId);
  const presence = usePresence(userId);
  const relationship = useClientStore('relationships', ({ relationships }) => relationships[userId]);
  const note = useNote(userId);
  const hidesPersonalInfo = useStreamerMode('hidesPersonalInfo');
  const widgetData = useWidgetData(userId);
  const loaded = useClientStore('profiles', ({ profiles }) => profiles[userId]?.[guildId ?? ME]);
  const profile = loaded?.profile as APIUserProfile | null | undefined;
  const isOld = loaded?.loadedAt === 0;

  useEffect(() => {
    if (!isWebhook) {
      void client.users.loadProfile(userId, guildId);
    }
  }, [userId, guildId, isWebhook, isOld]);

  return useMemo(
    () =>
      ({
        ...widgetData,
        profile: profile ? getVisibleProfile(profile, member, parts, hidesPersonalInfo) : null,
        presence: presence ?? { status: 'offline' },
        relationshipType: relationship?.type ?? null,
        note: hidesPersonalInfo ? null : (note ?? null),
        guild: guild ? { ...guild, roles: Object.values(guild.roles) } : null,
      }) as UserProfileDataProps,
    [profile, member, parts, presence, relationship, note, guild, widgetData, hidesPersonalInfo],
  );
};
