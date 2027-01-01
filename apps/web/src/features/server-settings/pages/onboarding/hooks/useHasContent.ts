import { channelsDraft } from '@/features/server-settings/pages/onboarding/lib/channelsDraft';
import { isGuideEmpty } from '@/features/server-settings/pages/onboarding/lib/guideDraft';
import { questionsDraft } from '@/features/server-settings/pages/onboarding/lib/questionsDraft';
import type { OnboardingStep } from '@/features/server-settings/pages/onboarding/lib/steps';
import { useGuideDraft } from './useGuideDraft';
import { useSavedOnboarding } from './useSavedOnboarding';

/** Whether something was set up in this step. Otherwise it can only be skipped. */
export const useHasContent = (guildId: string, step: OnboardingStep) => {
  const saved = useSavedOnboarding(guildId);
  const { default_channel_ids: ids } = channelsDraft.useValues(saved);
  const { prompts } = questionsDraft.useValues(saved);
  const guide = useGuideDraft(guildId);

  switch (step) {
    case 'safety':
      return true;

    case 'channels':
      return ids.length > 0;

    case 'questions':
      return prompts.length > 0;

    case 'guide':
      return !isGuideEmpty(guide);

    default:
      return false;
  }
};
