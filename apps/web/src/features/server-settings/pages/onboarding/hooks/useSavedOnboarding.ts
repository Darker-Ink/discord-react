import { useClientStore } from '@/shared/hooks/useClientStore';
import { NO_GUIDE, NO_ONBOARDING } from '@/features/server-settings/pages/onboarding/lib/savedOnboarding';

/** What the server has now, without the changes that aren't saved. */
export const useSavedOnboarding = (guildId: string) => {
  return useClientStore('onboarding', ({ onboarding }) => onboarding[guildId]?.value ?? NO_ONBOARDING);
};

export const useSavedGuide = (guildId: string) => {
  return useClientStore('onboarding', ({ welcomes }) => welcomes[guildId]?.value ?? NO_GUIDE);
};

export const useIsOnboardingLoading = (guildId: string) => {
  return useClientStore('onboarding', ({ onboarding }) => {
    const { value, isLoading } = onboarding[guildId] ?? {};

    return !value && isLoading === true;
  });
};
