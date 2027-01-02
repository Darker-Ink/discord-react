import { intl, t } from '@discord/i18n';
import { chatBox } from '@discord/settings';
import { Emoji } from 'discord-mana';
import { category, toggle } from '@/features/settings/lib/nodes/define';
import { accountSetting, deviceSetting } from '@/features/settings/lib/values';

export const markdownPreview = toggle({
  key: 'chat_text_box_previews',
  title: t.PREVIEW_MARKDOWN_DESCRIPTION,
  ...accountSetting('previewMarkdown'),
});

export const chatBoxCategory = category({
  key: 'appearance_chat_box_category',
  title: t.USER_SETTINGS_DISPLAY_CHAT_BOX,
  getSearchTerms: () => [intl.string(t.FORM_LABEL_ACCESSIBILITY_CHAT_INPUT)],
  items: [
    markdownPreview,
    toggle({
      key: 'chat_emoji_convert_emoticons',
      title: t.CONVERT_EMOTICONS,

      useDescription: () =>
        intl.format(t.CONVERT_EMOTICONS_SUBTITLE, { emojiHook: (_, key) => <Emoji key={key} emojiName="🙂" /> }),

      ...accountSetting('convertEmoticons'),
    }),
    toggle({
      key: 'chat_stickers_autocomplete',
      title: t.USER_SETTINGS_DISPLAY_STICKERS_AUTOCOMPLETE,
      ...accountSetting('includeStickersInAutocomplete'),
    }),
    toggle({
      key: 'chat_game_mentions_autocomplete',
      title: t.USER_SETTINGS_DISPLAY_GAME_MENTIONS_AUTOCOMPLETE,
      ...accountSetting('includeGameMentionsInAutocomplete'),
    }),
    toggle({
      key: 'enable_send_button_outside_experiment',
      title: t.SHOW_SEND_MESSAGE_BUTTON,
      ...deviceSetting(chatBox, 'hasSendButton'),
    }),
  ],
});
