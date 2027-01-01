import { ActivityType } from '@discord/core';
import { names } from '@discord/settings';
import type { APIResolvedChannel } from 'discord-mana';
import { useMemo } from 'react';
import { usePresence } from './usePresence';
import { useVoicePresence } from './useVoicePresence';

/** What someone is doing, for the line under their name in a list. The settings can leave parts of it out. */
export const useListedActivity = (userId: string, guildId?: string | null) => {
  const presence = usePresence(userId, guildId);
  const { voiceChannel, applicationStream } = useVoicePresence(userId, guildId);
  const hasActivities = names.use('activities');
  const hasCustomStatuses = names.use('customStatuses');

  const shownPresence = useMemo(() => {
    if (!presence || (hasActivities && hasCustomStatuses)) {
      return presence;
    }

    const activities = (presence.activities ?? []).filter(({ type }) => {
      return type === ActivityType.Custom ? hasCustomStatuses : hasActivities;
    });

    return { ...presence, activities };
  }, [presence, hasActivities, hasCustomStatuses]);

  return {
    presence: shownPresence,
    voiceChannel: hasActivities ? (voiceChannel as APIResolvedChannel | undefined) : undefined,
    applicationStream: hasActivities ? applicationStream : undefined,
  };
};
