import { PreloadedUserSettings_GuildSettings as GuildSettingsMessage } from 'discord-protos/dist/discord_protos/discord_users/v1/PreloadedUserSettings';
import { Timestamp } from 'discord-protos/dist/discord_protos/google/protobuf/timestamp';
import type { SettingsEditor } from './createSettingsEditor';

export const createSuggestedChannelActions = ({ edit }: SettingsEditor) => ({
  /** Channels that the user visited before now no longer count as recent. */
  dismissSuggested: (guildId: string) => {
    const now = Timestamp.fromDate(new Date());

    edit('settings', 'guilds', ({ guilds }) => {
      guilds[guildId] ??= GuildSettingsMessage.create();
      guilds[guildId].guildRecentsDismissedAt = now;
    });
  },
});
