import { ME, RelationshipType } from '@discord/core';
import { profiles } from '@discord/settings';
import { isNonUserBot, type APIProfileUser, type APIUserProfile, type UserProfileDataProps } from 'discord-mana';
import { useEffect, useMemo } from 'react';
import { useNote } from '@/features/user-profile/hooks/useNote';
import { useVisibleProfileParts } from '@/features/user-profile/hooks/useVisibleProfileParts';
import { useWidgetData } from '@/features/user-profile/hooks/useWidgetData';
import { getVisibleProfile, withoutActivities } from '@/features/user-profile/lib/visibleProfile';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser, useGuild, useMember } from '@/shared/hooks/useEntities';
import { usePresence } from '@/shared/hooks/usePresence';
import { useProfileCollectibles } from '@/shared/hooks/useProfileCollectibles';
import { client } from '@/shared/lib/client';
import { useStreamerMode } from '@/shared/lib/streamerMode';

/**
 * What a profile shows of someone. It loads the rest of it, and is without that until then. `edited` takes the place of
 * the loaded one, with the changes that the user hasn't saved.
 */
export const useProfileData = (user: APIProfileUser, guildId: string | null, edited?: APIUserProfile) => {
  const { id: userId } = user;
  const isWebhook = isNonUserBot(user);
  const parts = useVisibleProfileParts(userId);
  const areActivitiesShown = profiles.use('activities');
  const isOwn = useCurrentUser()?.id === userId;
  const guild = useGuild(guildId);
  const member = useMember(guildId, userId);
  const fullPresence = usePresence(userId);
  const relationship = useClientStore('relationships', ({ relationships }) => relationships[userId]);
  const note = useNote(userId);
  const hidesPersonalInfo = useStreamerMode('hidesPersonalInfo');
  const widgetData = useWidgetData(userId);
  const loaded = useClientStore('profiles', (state) => state.profiles[userId]?.[guildId ?? ME]);
  const profile = loaded?.profile ? (edited ?? (loaded.profile as APIUserProfile)) : null;

  const visibleProfile = useMemo(
    () => (profile ? getVisibleProfile(profile, edited ? undefined : member, parts) : null),
    [profile, edited, member, parts],
  );

  const { profileEffect, profileFrame } = useProfileCollectibles(visibleProfile, guildId);
  const isOld = loaded?.loadedAt === 0;
  const hasFailed = loaded?.errorStatus !== undefined;

  useEffect(() => {
    if (!isWebhook) {
      void client.users.loadProfile(userId, guildId);
    }
  }, [userId, guildId, isWebhook, isOld]);

  const presence = useMemo(() => {
    return fullPresence && !areActivitiesShown && !isOwn ? withoutActivities(fullPresence) : fullPresence;
  }, [fullPresence, areActivitiesShown, isOwn]);

  return useMemo(
    () =>
      ({
        ...widgetData,
        profile: visibleProfile,
        profileEffect,
        profileFrame,
        presence: presence ?? { status: 'offline' },
        relationshipType: relationship?.type ?? null,
        isIgnored: relationship?.user_ignored ?? false,
        hasFailed,
        friendsSince:
          relationship?.type === RelationshipType.Friend && relationship.since ? new Date(relationship.since) : null,
        note: hidesPersonalInfo ? null : (note ?? null),
        guild: guild ? { ...guild, roles: Object.values(guild.roles) } : null,
      }) as UserProfileDataProps,
    [
      visibleProfile,
      hasFailed,
      profileEffect,
      profileFrame,
      presence,
      relationship,
      note,
      guild,
      widgetData,
      hidesPersonalInfo,
    ],
  );
};
