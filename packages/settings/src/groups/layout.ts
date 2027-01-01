import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

/** What's around the chat, apart from the lists on the left. */
export const layout = defineSettings({
  id: 'layout',
  title: t.CLIENT_SETTINGS_LAYOUT,
  settings: {
    channelTopics: toggle({
      label: t.CLIENT_SETTING_CHANNEL_TOPICS,
      description: t.CLIENT_SETTING_CHANNEL_TOPICS_DESCRIPTION,
      default: true,
    }),

    activeNow: toggle({
      label: t.GAME_FEED_CURRENT_HEADER_TITLE,
      description: t.CLIENT_SETTING_ACTIVE_NOW_DESCRIPTION,
      default: true,
    }),

    helpButton: toggle({
      label: t.CLIENT_SETTING_HELP_BUTTON,
      description: t.CLIENT_SETTING_HELP_BUTTON_DESCRIPTION,
      default: true,
    }),
  },
});
