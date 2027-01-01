import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { select } from '@settings/definitions';

/** Emoji that aren't a server's own. */
export const emoji = defineSettings({
  id: 'emoji',
  title: t.EMOJI,
  settings: {
    // The values are the ones discord-mana's EmojiProvider takes.
    set: select({
      label: t.CLIENT_SETTING_EMOJI_SET,
      description: t.CLIENT_SETTING_EMOJI_SET_DESCRIPTION,
      default: 'twemoji',
      options: [
        {
          value: 'twemoji',
          label: t.CLIENT_SETTING_EMOJI_SET_TWEMOJI,
          image: new URL('../assets/emoji-twemoji.webp', import.meta.url).href,
        },
        {
          value: 'noto',
          label: t.CLIENT_SETTING_EMOJI_SET_NOTO,
          image: new URL('../assets/emoji-noto.webp', import.meta.url).href,
        },
        {
          value: 'fluent',
          label: t.CLIENT_SETTING_EMOJI_SET_FLUENT,
          image: new URL('../assets/emoji-fluent.webp', import.meta.url).href,
        },
      ],
    }),
  },
});
