import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

/** The server list, then the channel list. */
export const lists = defineSettings({
  id: 'lists',
  title: t.CLIENT_SETTINGS_LISTS,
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

    unreadDots: toggle({
      label: t.CLIENT_SETTING_UNREAD_DOTS,
      description: t.CLIENT_SETTING_UNREAD_DOTS_DESCRIPTION,
      default: true,
    }),

    callIcons: toggle({
      label: t.CLIENT_SETTING_CALL_ICONS,
      description: t.CLIENT_SETTING_CALL_ICONS_DESCRIPTION,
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

    voiceStatuses: toggle({
      label: t.CLIENT_SETTING_VOICE_STATUSES,
      description: t.CLIENT_SETTING_VOICE_STATUSES_DESCRIPTION,
      default: true,
    }),

    hidesMutedChannels: toggle({
      label: t.HIDE_MUTED_CHANNELS,
      description: t.CLIENT_SETTING_HIDE_MUTED_CHANNELS_DESCRIPTION,
      default: false,
    }),
  },
});
