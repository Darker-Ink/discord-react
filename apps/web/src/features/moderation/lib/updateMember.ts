import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { client } from '@/shared/lib/client';
import type { MemberChanges } from '@discord/core';

/** For changes that are made right from a menu, without a modal to show an error in. */
export const updateMember = async (guildId: string, userId: string, changes: MemberChanges) => {
  try {
    await client.moderation.updateMember(guildId, userId, changes);
  } catch {
    showToast({ text: intl.string(t.ERROR_OCCURRED_TRY_AGAIN), variant: 'critical' });
  }
};
