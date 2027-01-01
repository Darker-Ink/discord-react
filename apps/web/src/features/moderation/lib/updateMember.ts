import { showToast } from 'discord-mana';
import { client } from '@/shared/lib/client';
import type { MemberChanges } from '@discord-react/core';

/** For changes that are made right from a menu, without a modal to show an error in. */
export const updateMember = async (guildId: string, userId: string, changes: MemberChanges) => {
  try {
    await client.moderation.updateMember(guildId, userId, changes);
  } catch {
    showToast({ text: 'An error occurred, please try again.', variant: 'critical' });
  }
};
