import { rankUses, searchStickers, type Sticker } from '@discord/core';
import { getEmojiWithSkinTone, getUnicodeEmojiByName } from 'discord-mana';
import { client } from '@/shared/lib/client';

const SKIN_TONES = ['', '🏻', '🏼', '🏽', '🏾', '🏿'];

/** A sticker is found by typing the emoji that it goes with. */
const getTagEmojis = (tag: string) => {
  const emoji = getUnicodeEmojiByName(tag);

  return emoji ? SKIN_TONES.map((tone) => getEmojiWithSkinTone(emoji, tone).surrogates) : [];
};

/** Searches the stickers of all servers and packs. */
export const findStickers = (query: string): Sticker[] => {
  const { guilds, stickerPacks, userSettings } = client.stores;
  const scores = new Map(rankUses(userSettings.getState().frecency, 'sticker').map(({ key, score }) => [key, score]));

  const groups = [...Object.values(guilds.getState().guilds), ...(stickerPacks.getState().packs.value ?? [])];

  const stickers = groups.flatMap((group) =>
    group.stickers.map((sticker: Sticker) => ({ sticker, groupName: group.name })),
  );

  return searchStickers(stickers, query, { getTagEmojis, getScore: (id) => scores.get(id) ?? 0 });
};
