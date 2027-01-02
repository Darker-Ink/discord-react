import { PreloadedUserSettings_GuildSettings as GuildSettingsMessage } from 'discord-protos/dist/discord_protos/discord_users/v1/PreloadedUserSettings';
import type { RaidAlertSettings } from '@core/userSettings';
import type { SettingsEditor } from './createSettingsEditor';

export const createRaidAlertActions = ({ edit }: SettingsEditor) => ({
  /** Whether a server tells the user about raids in the app and on the phone. */
  setRaidAlerts: (guildId: string, { inApp, push }: RaidAlertSettings) => {
    edit('settings', 'guilds', ({ guilds }) => {
      guilds[guildId] ??= GuildSettingsMessage.create();
      guilds[guildId].disableRaidAlertNag = !inApp;
      guilds[guildId].disableRaidAlertPush = !push;
    });
  },
});
