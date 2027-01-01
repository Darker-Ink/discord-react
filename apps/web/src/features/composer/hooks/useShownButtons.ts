import { type Channel, ChannelType } from '@discord/core';
import { chatButtons } from '@discord/settings';
import type { ShownButtons } from 'discord-mana';
import { useRecipients } from '@/shared/hooks/useRecipients';

/** The buttons next to the text that the user didn't turn off. A bot is sent no GIFs and stickers. */
export const useShownButtons = (channel: Channel): ShownButtons => {
  const [recipient] = useRecipients(channel);
  const isWithBot = channel.type === ChannelType.DM && recipient?.bot === true;
  const hasGifs = chatButtons.use('gif');
  const hasStickers = chatButtons.use('sticker');

  return {
    showGifButton: hasGifs && !isWithBot,
    showStickerButton: hasStickers && !isWithBot,
    showEmojiButton: chatButtons.use('emoji'),
    showAppLauncher: chatButtons.use('apps'),
  };
};
