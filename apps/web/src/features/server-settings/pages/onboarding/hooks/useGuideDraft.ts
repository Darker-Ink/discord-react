import { guideDraft } from '@/features/server-settings/pages/onboarding/lib/guideDraft';
import { useSavedGuide } from './useSavedOnboarding';

/** What's in the guide, with the changes that aren't saved yet. */
export const useGuideDraft = (guildId: string) => guideDraft.useValues(useSavedGuide(guildId));
