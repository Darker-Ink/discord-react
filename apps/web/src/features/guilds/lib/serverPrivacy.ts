import type { ServerPrivacy } from '@/features/guilds/components/PrivacySettingsModal';
import { client } from '@/shared/lib/client';

/** The lists have the servers where it's not allowed. */
const RESTRICTED_LISTS = {
  directMessages: 'restrictedGuildIds',
  messageRequests: 'messageRequestRestrictedGuildIds',
  shareActivity: 'activityRestrictedGuildIds',
  activityJoining: 'activityJoiningRestrictedGuildIds',
} as const;

const PRIVACY_SETTINGS = Object.keys(RESTRICTED_LISTS) as (keyof ServerPrivacy)[];

export const getPrivacy = (guildId: string) => {
  const entries = PRIVACY_SETTINGS.map((setting) => {
    return [setting, !client.settings.get(RESTRICTED_LISTS[setting]).includes(guildId)];
  });

  return Object.fromEntries(entries) as Record<keyof ServerPrivacy, boolean>;
};

export const savePrivacy = (guildId: string, privacy: ServerPrivacy) => {
  const saved = getPrivacy(guildId);

  for (const setting of PRIVACY_SETTINGS) {
    if (privacy[setting] !== saved[setting]) {
      const list = RESTRICTED_LISTS[setting];
      const others = client.settings.get(list).filter((id) => id !== guildId);

      client.settings.set(list, privacy[setting] ? others : [...others, guildId]);
    }
  }
};
