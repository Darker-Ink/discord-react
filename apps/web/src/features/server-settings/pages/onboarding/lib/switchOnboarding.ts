import { client } from '@/shared/lib/client';
import { showSaveError } from './saveErrors';

/** For new members. The guide has its own switch. */
export const switchOnboarding = async (guildId: string, enabled: boolean) => {
  try {
    await client.community.updateOnboarding(guildId, { enabled });
  } catch (error) {
    showSaveError(error);
  }
};
