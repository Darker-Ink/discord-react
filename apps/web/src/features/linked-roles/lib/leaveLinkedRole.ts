import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { client } from '@/shared/lib/client';

export const leaveLinkedRole = async (guildId: string, roleId: string) => {
  try {
    await client.roles.unclaim(guildId, roleId);
  } catch {
    showToast({ text: intl.string(t.ERROR_OCCURRED_TRY_AGAIN), variant: 'critical' });
  }
};
