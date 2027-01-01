import { openSettings } from '@/features/settings';
import { chooseProfileServer, openProfileTab } from '@/features/profile-form/lib/profileStore';

/** Opens what changes the user's main profile, or the one they have in a server. */
export const editProfile = (guildId: string | null = null) => {
  openSettings('profile_panel');
  openProfileTab(guildId === null ? 'main' : 'servers');

  if (guildId !== null) {
    chooseProfileServer(guildId);
  }
};
