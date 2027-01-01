import { useEffect } from 'react';
import { navigate } from 'wouter/use-browser-location';
import { isHalfway } from '@/features/onboarding/lib/onboardingMember';
import { ONBOARDING_PAGE, openOnboarding } from '@/features/onboarding/lib/onboardingPage';
import { isOnboardingMember, onboardMember } from '@/features/onboarding/lib/onboardMember';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser, useGuild, useMember } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';

const resume = async (guildId: string, channelId: string | null) => {
  // They were asked for before the connection was lost.
  if (isOnboardingMember(guildId)) {
    return client.onboarding.startIfNeeded(guildId);
  }

  if ((await onboardMember(guildId)) === 'completed') {
    navigate(getChannelPath(guildId, channelId === ONBOARDING_PAGE ? null : channelId));
  }
};

/** Whatever is opened in a server, its questions come first. They start again for someone who left them halfway. */
export const useResumeOnboarding = (guildId: string | null, channelId: string | null) => {
  const guild = useGuild(guildId);
  const member = useMember(guildId ?? '', useCurrentUser()?.id);
  const needsAnswers = isHalfway(guild, member);
  const isReady = useClientStore('onboarding', (state) => state.onboarding[guildId ?? '']?.status === 'ready');

  useEffect(() => {
    if (!guildId) {
      return;
    }

    if (isReady) {
      if (channelId !== ONBOARDING_PAGE) {
        openOnboarding(guildId);
      }
    } else if (needsAnswers) {
      void resume(guildId, channelId);
    }
  }, [guildId, channelId, isReady, needsAnswers]);
};
