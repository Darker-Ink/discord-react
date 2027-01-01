import { createContext, useContext, type ReactNode } from 'react';
import { Anchor } from '@discord-mana/components';

// Strings the chat input renders, in the client's en-US wording. Apps can provide translations through
// ChatInputI18nContext.
export const DEFAULT_CHAT_INPUT_I18N = {
  NO_SEND_MESSAGES_PERMISSION_PLACEHOLDER: 'You do not have permission to send messages in this channel.',
  CHAT_ATTACH_PLUS_BUTTON_A11Y_LABEL: 'More message options',
  CHAT_INPUT_BUTTON_INSERT_EMOJI: 'Add Emoji',
  CHAT_INPUT_BUTTON_INSERT_GIF: 'Send GIF',
  GIF_BUTTON_LABEL: 'Open GIF picker',
  STICKER_BUTTON_LABEL: 'Open sticker picker',
  PREMIUM_GIFT_BUTTON_LABEL: 'Send a gift',
  PREMIUM_GIFT_BUTTON_TOOLTIP: 'Upgrade your friends! Gift them awesome chat perks with Nitro.',
  APPS: 'Apps',
  SEND_MESSAGE: 'Send Message',
  EXPRESSION_PICKER: 'Expression Picker',
  EXPRESSION_PICKER_CATEGORIES_A11Y_LABEL: 'Expression Picker Categories',
  EXPRESSION_PICKER_GIF: 'GIFs',
  EXPRESSION_PICKER_STICKER: 'Stickers',
  EXPRESSION_PICKER_EMOJI: 'Emoji',
  CHARACTER_COUNT_AT_LIMIT: 'Message is at max length',
  CHARACTER_COUNT_OVER_LIMIT: 'Message is too long',
  CHARACTER_COUNT_CLOSE_TO_LIMIT: (count: number) => `${count} characters remaining`,
  PREMIUM_MESSAGE_LENGTH_CHATBOX_FLAIR: (maxLength: number) =>
    `Nitro is powering you with ${maxLength} characters per message!`,
  PREMIUM_MESSAGE_LENGTH_UPSELL_TOOLTIP_WITHOUT_LINK: 'Send longer messages with Discord Nitro!',
  PREMIUM_MESSAGE_LENGTH_UPSELL_TOOLTIP: (onLearnMore: () => void): ReactNode => (
    <>
      Send longer messages with <Anchor onClick={onLearnMore}>Discord Nitro!</Anchor>
    </>
  ),
  ATTACHMENT_UTILITIES: 'Upload Attachment Utilities',
  ATTACHMENT_UTILITIES_SPOILER: 'Spoiler Attachment',
  ATTACHMENT_UTILITIES_MODIFY: 'Modify Attachment',
  ATTACHMENT_UTILITIES_REMOVE: 'Remove Attachment',
  IMAGE_ALT: 'Alt',
  SPOILER: 'Spoiler',
  MARKDOWN_BOLD: 'Bold',
  MARKDOWN_ITALIC: 'Italic',
  MARKDOWN_UNDERLINE: 'Underline',
  MARKDOWN_STRIKETHROUGH: 'Strikethrough',
  MARKDOWN_INLINE_CODE: 'Code',
  QUOTE: 'Quote',
  OPEN_MEDIA_VIEWER_A11Y_TEXT: (filename: string) => `Open expanded image view for ${filename}`,
  OPEN_MEDIA_VIEWER_WITH_ALT_A11Y_TEXT: (filename: string, alt: string) =>
    `Open expanded image view for ${filename} with description ${alt}`,
  UNKNOWN_CHANNEL: 'unknown',
  UNKNOWN_ROLE_PLACEHOLDER: 'unknown-role',
  NO_ACCESS: 'No Access',
};

export type ChatInputI18n = typeof DEFAULT_CHAT_INPUT_I18N;

export const ChatInputI18nContext = createContext<ChatInputI18n>(DEFAULT_CHAT_INPUT_I18N);

ChatInputI18nContext.displayName = 'ChatInputI18nContext';

export const useChatInputI18n = () => useContext(ChatInputI18nContext);
