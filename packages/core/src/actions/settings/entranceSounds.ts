import { PreloadedUserSettings_GuildSettings as GuildSettingsMessage } from 'discord-protos/dist/discord_protos/discord_users/v1/PreloadedUserSettings';
import type { EntranceSound } from '@core/userSettings';
import type { SettingsEditor } from './createSettingsEditor';

export const createEntranceSoundActions = ({ edit }: SettingsEditor) => ({
  /** What plays when the user joins a voice channel of a server, or of any with `ALL_SERVERS`. Null is nothing. */
  setEntranceSound: (guildId: string, sound: EntranceSound | null) => {
    edit('settings', 'guilds', ({ guilds }) => {
      guilds[guildId] ??= GuildSettingsMessage.create();

      guilds[guildId].joinSound = sound
        ? { soundId: BigInt(sound.soundId), guildId: BigInt(sound.guildId) }
        : undefined;
    });
  },
});
