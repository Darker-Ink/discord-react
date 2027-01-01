import { profiles } from '@discord/settings';
import { useMemo } from 'react';
import type { VisibleProfileParts } from '@/features/user-profile/lib/visibleProfile';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useVisibleUserParts } from '@/shared/hooks/useVisibleUser';
import { useStreamerMode } from '@/shared/lib/streamerMode';

/** What the settings say to show of someone's profile. */
export const useVisibleProfileParts = (userId: string): VisibleProfileParts => {
  const userParts = useVisibleUserParts();
  const connections = !useStreamerMode('hidesPersonalInfo');
  const colors = profiles.use('profileColors');
  const effects = profiles.use('profileEffects');
  const frames = profiles.use('profileFrames');

  // The user changes their own badges right on their profile.
  const isOwn = useCurrentUser()?.id === userId;
  const hasBadges = profiles.use('badges');
  const badges = hasBadges || isOwn;

  return useMemo(
    () => ({ ...userParts, badges, colors, effects, frames, connections }),
    [userParts, badges, colors, effects, frames, connections],
  );
};
