import type { PreloadedUserSettings } from 'discord-protos';

/** How someone who can act on raids hears about them. */
export interface RaidAlertSettings {
  /** In a bar at the top of the app. */
  inApp: boolean;

  /** On the phone. */
  push: boolean;
}

export const getRaidAlertSettings = (settings: PreloadedUserSettings | null, guildId: string): RaidAlertSettings => {
  const guild = settings?.guilds?.guilds[guildId];

  return { inApp: !guild?.disableRaidAlertNag, push: !guild?.disableRaidAlertPush };
};
