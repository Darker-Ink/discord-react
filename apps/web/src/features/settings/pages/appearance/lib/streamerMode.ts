import { t } from '@discord/i18n';
import { streamerMode } from '@discord/settings';
import { category, fieldSet, toggle } from '@/features/settings/lib/nodes/define';
import { deviceSetting } from '@/features/settings/lib/values';

const isDesktop = () => window.desktop !== undefined;

/** The system only lets apps hide their windows on Windows and macOS. */
const canHideWindow = () => window.desktop !== undefined && window.desktop.platform !== 'linux';

export const streamerModeSwitch = toggle({
  key: 'streaming_enable_streamer_mode',
  title: t.USER_SETTINGS_ENABLE_STREAMER_MODE,
  description: t.USER_SETTINGS_ENABLE_STREAMER_MODE_DESCRIPTION,
  ...deviceSetting(streamerMode, 'isOn'),
});

export const streamerModeCategory = category({
  key: 'streamer_mode_category',
  title: t.STREAMER_MODE,
  items: [
    streamerModeSwitch,
    toggle({
      key: 'streaming_auto_streamer_mode',
      title: t.USER_SETTINGS_AUTO_STREAMER_MODE_LABEL,
      useIsShown: isDesktop,
      ...deviceSetting(streamerMode, 'isAutomatic'),
    }),
    fieldSet({
      key: 'streamer_mode_options_list',
      title: t.USER_SETTINGS_STREAMER_MODE_OPTIONS_TITLE,
      isCompact: true,
      items: [
        toggle({
          key: 'streamer_mode_hide_personal_information',
          title: t.USER_SETTINGS_STREAMER_MODE_HIDE_PERSONAL_INFORMATION_JOINT_TITLE,
          ...deviceSetting(streamerMode, 'hidesPersonalInfo'),
        }),
        toggle({
          key: 'streamer_mode_hide_invite_links',
          title: t.USER_SETTINGS_STREAMER_MODE_HIDE_INVITES_LABEL,
          ...deviceSetting(streamerMode, 'hidesInvites'),
        }),
        toggle({
          key: 'streamer_mode_disable_sounds',
          title: t.USER_SETTINGS_STREAMER_MODE_DISABLE_SOUNDS_LABEL,
          ...deviceSetting(streamerMode, 'mutesSounds'),
        }),
        toggle({
          key: 'streamer_mode_disable_notifications',
          title: t.USER_SETTINGS_STREAMER_MODE_DISABLE_NOTIFICATIONS_LABEL,
          ...deviceSetting(streamerMode, 'mutesNotifications'),
        }),
        toggle({
          key: 'streamer_mode_hide_discord_window_from_screen_capture',
          title: t.HIDE_WINDOW_FROM_STREAM_LABEL,
          description: t.HIDE_WINDOW_FROM_STREAM_DESCRIPTION,
          useIsShown: canHideWindow,
          ...deviceSetting(streamerMode, 'hidesWindow'),
        }),
      ],
    }),
  ],
});
