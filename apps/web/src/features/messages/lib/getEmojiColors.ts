import type { ReactionEmoji } from '@discord/core';
import { getImagePalette, rgbToHex } from 'discord-mana';
import { getEmojiURL } from '@/shared/lib/cdn';
import { getEmojiImage } from '@/shared/lib/emojiImages';

/** The colors of an emoji, for a super reaction with it. None when its image doesn't load. */
export const getEmojiColors = async ({ id, name }: ReactionEmoji) => {
  const url = id ? getEmojiURL({ id, animated: false }) : getEmojiImage(name ?? '');

  if (!url) {
    return [];
  }

  try {
    return (await getImagePalette(url)).map(rgbToHex);
  } catch {
    return [];
  }
};
