import { showToast } from 'discord-mana';
import { request } from '@/shared/lib/request';

interface MemberChanges {
  roles?: string[];
  flags?: number;
  mute?: boolean;
  deaf?: boolean;

  /** The voice channel to move them to. Null disconnects them. */
  channel_id?: string | null;
}

/** For changes that are made right from a menu, without a modal to show an error in. */
export const updateMember = async (guildId: string, userId: string, changes: MemberChanges) => {
  try {
    await request('PATCH', `/guilds/${guildId}/members/${userId}`, { body: changes });
  } catch {
    showToast({ text: 'An error occurred, please try again.', variant: 'critical' });
  }
};
