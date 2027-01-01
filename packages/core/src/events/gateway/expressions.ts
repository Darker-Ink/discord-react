import type { SoundboardSound } from '@core/types';

interface GuildSounds {
  guild_id: string;
  soundboard_sounds: SoundboardSound[];
}

export interface ExpressionEvents {
  /** The answer to `Opcode.RequestSoundboardSounds`, one for each server. */
  SOUNDBOARD_SOUNDS: GuildSounds;

  GUILD_SOUNDBOARD_SOUNDS_UPDATE: GuildSounds;
  GUILD_SOUNDBOARD_SOUND_CREATE: SoundboardSound;
  GUILD_SOUNDBOARD_SOUND_UPDATE: SoundboardSound;
  GUILD_SOUNDBOARD_SOUND_DELETE: { guild_id: string; sound_id: string };
}
