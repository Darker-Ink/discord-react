import { chatButtons } from '@discord/settings';
import type { ShownButtons } from 'discord-mana';

/** The buttons next to the text that the user didn't turn off. */
export const useShownButtons = (): ShownButtons => ({
  showGiftButton: chatButtons.use('gift'),
  showGifButton: chatButtons.use('gif'),
  showStickerButton: chatButtons.use('sticker'),
  showEmojiButton: chatButtons.use('emoji'),
  showAppLauncher: chatButtons.use('apps'),
});
