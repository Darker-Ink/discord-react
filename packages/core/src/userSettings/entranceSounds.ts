import type { PreloadedUserSettings } from 'discord-protos';
import { DEFAULT_SOUNDS } from '@core/constants';

/** The server of the settings that count everywhere else. */
export const ALL_SERVERS = '0';

/** A sound that plays when the user joins a voice channel. */
export interface EntranceSound {
  soundId: string;

  /** Where the sound is from. `DEFAULT_SOUNDS` for Discord's own. */
  guildId: string;
}

/** The sound for one server. `isInherited` says that it's the one for all servers. */
export const getEntranceSound = (settings: PreloadedUserSettings | null, guildId: string) => {
  const guilds = settings?.guilds?.guilds;
  const own = guilds?.[guildId]?.joinSound;
  const sound = own ?? guilds?.[ALL_SERVERS]?.joinSound;

  if (!sound) {
    return null;
  }

  return {
    soundId: String(sound.soundId),
    guildId: String(sound.guildId) || DEFAULT_SOUNDS,
    isInherited: own === undefined,
  };
};
