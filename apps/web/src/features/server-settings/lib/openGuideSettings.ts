import { goToStep } from '@/features/server-settings/pages/onboarding/lib/steps';
import { openServerSettings } from './openServerSettings';

/** Where the Server Guide is changed. */
export const openGuideSettings = (guildId: string) => {
  goToStep(guildId, 'guide');
  openServerSettings(guildId, 'onboarding');
};
