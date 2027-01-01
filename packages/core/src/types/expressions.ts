import type { APIEmoji, APISoundboardSound, APISticker, APIStickerPack, APIUser } from 'discord-api-types/v10';

/** An emoji of a server. Who made it is only known after loading the server's emojis for its settings. */
export interface CustomEmoji extends Omit<APIEmoji, 'id' | 'name'> {
  id: string;
  name: string;
  guildId: string;
}

export type Sticker = APISticker;

export type StickerPack = APIStickerPack;

export interface SoundboardSound extends APISoundboardSound {
  /** `DEFAULT_SOUNDS` for the ones that everyone has. */
  guild_id: string;

  user_id?: string;
  user?: APIUser;
}
