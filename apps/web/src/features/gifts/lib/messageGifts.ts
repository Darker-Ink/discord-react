import { getGiftCodes, type Message } from '@discord/core';

/** A gift that was sent with words of its own. Its link is in the embed. */
const CUSTOM_GIFT = 41;

export const isCustomGift = (message: Pick<Message, 'type'>) => Number(message.type) === CUSTOM_GIFT;

export const getMessageGifts = (message: Pick<Message, 'type' | 'content' | 'embeds'>) => {
  return getGiftCodes(isCustomGift(message) ? message.embeds?.[0]?.url : message.content);
};
