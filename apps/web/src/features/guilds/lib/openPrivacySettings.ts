import { guildModals } from '@/features/guilds/modals';
import { getGuild } from '@/shared/lib/guildData';
import { getPrivacy, savePrivacy } from './serverPrivacy';

export const openPrivacySettings = (guildId: string) => {
  const guild = getGuild(guildId);

  if (guild) {
    void guildModals.privacySettings.open({
      guild,
      privacy: getPrivacy(guildId),
      onChange: (privacy) => savePrivacy(guildId, privacy),
    });
  }
};
