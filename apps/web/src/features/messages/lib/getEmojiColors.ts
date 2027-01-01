import type { ReactionEmoji } from '@discord/core';
import { emoji as emojiSettings } from '@discord/settings';
import { getImagePalette, loadEmojiResolvers, loadSpriteTile, rgbToHex } from 'discord-mana';
import { getEmojiURL } from '@/shared/lib/cdn';
import { getMissingEmojiImage } from '@/shared/lib/emojiImages';

/** Like the image that Discord reads the colors from. */
const TILE_SIZE = 80;

const getUnicodeEmojiURL = async (name: string) => {
  const { getEmojiSprite } = await loadEmojiResolvers(emojiSettings.get('set'));
  const sprite = getEmojiSprite({ name });

  return sprite ? loadSpriteTile(sprite, TILE_SIZE) : getMissingEmojiImage(name);
};

/** The colors of an emoji, for a super reaction with it. None when its image doesn't load. */
export const getEmojiColors = async ({ id, name }: ReactionEmoji) => {
  try {
    const url = id ? getEmojiURL({ id, animated: false }) : await getUnicodeEmojiURL(name ?? '');

    return (await getImagePalette(url)).map(rgbToHex);
  } catch {
    return [];
  }
};
