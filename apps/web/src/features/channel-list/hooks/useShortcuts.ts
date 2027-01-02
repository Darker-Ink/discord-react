import { getGuildPermissions } from '@discord/core';
import { useMemo } from 'react';
import { useIsLosingPerks } from '@/features/boosts';
import { useGuideAccess } from '@/features/server-guide/hooks/useGuideAccess';
import { getShortcuts } from '@/features/channel-list/lib/shortcuts';
import { useApplicantCount } from '@/features/members';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser, useGuild, useGuildSettings, useMember } from '@/shared/hooks/useEntities';

/** The rows above the channels. */
export const useShortcuts = (guildId: string) => {
  const guild = useGuild(guildId);
  const settings = useGuildSettings(guildId);
  const userId = useCurrentUser()?.id ?? '';
  const member = useMember(guildId, userId);

  const eventCount = useClientStore('scheduledEvents', ({ scheduledEvents }) => {
    return Object.values(scheduledEvents).filter((event) => event.guild_id === guildId).length;
  });

  const applicantCount = useApplicantCount(guild);
  const { canOpen: hasGuide } = useGuideAccess(guildId);
  const isLosingPerks = useIsLosingPerks(guildId);

  return useMemo(() => {
    if (!guild) {
      return [];
    }

    const permissions = getGuildPermissions(guild, member, userId);

    return getShortcuts({
      guild,
      settings,
      hasGuide,
      eventCount,
      applicantCount,
      isLosingPerks,
      can: (permission) => Boolean(permissions & permission),
    });
  }, [guild, settings, userId, member, hasGuide, eventCount, applicantCount, isLosingPerks]);
};
