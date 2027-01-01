import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

/** What's around the chat. */
export const layout = defineSettings({
  id: 'layout',
  title: t.CLIENT_SETTINGS_LAYOUT,
  settings: {
    discoverButton: toggle({
      label: t.CLIENT_SETTING_DISCOVER_BUTTON,
      description: t.CLIENT_SETTING_DISCOVER_BUTTON_DESCRIPTION,
      default: true,
    }),

    unreadDirectMessages: toggle({
      label: t.CLIENT_SETTING_UNREAD_DMS,
      description: t.CLIENT_SETTING_UNREAD_DMS_DESCRIPTION,
      default: true,
    }),

    serverBanners: toggle({
      label: t.CLIENT_SETTING_SERVER_BANNERS,
      description: t.CLIENT_SETTING_SERVER_BANNERS_DESCRIPTION,
      default: true,
    }),

    memberCount: toggle({
      label: t.CLIENT_SETTING_MEMBER_COUNT,
      description: t.CLIENT_SETTING_MEMBER_COUNT_DESCRIPTION,
      default: false,
    }),

    hidesMutedChannels: toggle({
      label: t.HIDE_MUTED_CHANNELS,
      description: t.CLIENT_SETTING_HIDE_MUTED_CHANNELS_DESCRIPTION,
      default: false,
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
