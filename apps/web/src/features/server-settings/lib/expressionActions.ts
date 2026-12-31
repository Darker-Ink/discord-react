import type { APIEmoji, APISoundboardSound, APISticker } from 'discord-api-types/v10';
import { request } from '@/shared/lib/request';
import type { RelatedEmoji } from './relatedEmoji';

export const uploadEmoji = (guildId: string, name: string, image: string) => {
  return request<APIEmoji>('POST', `/guilds/${guildId}/emojis`, { body: { image, name, roles: [] } });
};

/** With a replacement, messages show the new emoji where the old one was. */
export const deleteEmoji = (guildId: string, emojiId: string, replacementId?: string) => {
  return request('DELETE', `/guilds/${guildId}/emojis/${emojiId}`, {
    body: replacementId ? { replaced_by: replacementId } : undefined,
  });
};

interface StickerDetails {
  name: string;
  description: string;

  /** The id of an emoji, or a standard emoji. */
  tags: string;
}

export const uploadSticker = (guildId: string, details: StickerDetails, file: File) => {
  const body = new FormData();

  body.append('name', details.name);
  body.append('tags', details.tags);
  body.append('description', details.description);
  body.append('file', file);

  return request<APISticker>('POST', `/guilds/${guildId}/stickers`, { body });
};

export const updateSticker = (guildId: string, stickerId: string, details: StickerDetails) => {
  return request<APISticker>('PATCH', `/guilds/${guildId}/stickers/${stickerId}`, { body: details });
};

interface SoundDetails {
  name: string;
  volume: number;
  emoji: RelatedEmoji | null;
}

/** Custom emoji go by id, standard ones by name. */
const toSoundBody = ({ name, volume, emoji }: SoundDetails) => ({
  name,
  volume,
  emoji_id: emoji?.id ?? null,
  emoji_name: emoji?.id ? null : (emoji?.name ?? null),
});

/** The sound is a data URI. */
export const uploadSound = (guildId: string, details: SoundDetails, sound: string) => {
  return request<APISoundboardSound>('POST', `/guilds/${guildId}/soundboard-sounds`, {
    body: { ...toSoundBody(details), sound },
  });
};

export const updateSound = (guildId: string, soundId: string, details: SoundDetails) => {
  return request<APISoundboardSound>('PATCH', `/guilds/${guildId}/soundboard-sounds/${soundId}`, {
    body: toSoundBody(details),
  });
};

export const deleteSound = (guildId: string, soundId: string) => {
  return request('DELETE', `/guilds/${guildId}/soundboard-sounds/${soundId}`);
};
