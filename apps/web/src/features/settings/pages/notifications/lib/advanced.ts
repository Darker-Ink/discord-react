import { intl, t } from '@discord/i18n';
import { notifications } from '@discord/settings';
import { openSettings } from '@/features/settings/lib/openSettings';
import { accordion, category, radio, select, toggle } from '@/features/settings/lib/nodes/define';
import { describeItems } from '@/features/settings/lib/nodes/describeItems';
import { accountSetting, deviceSetting } from '@/features/settings/lib/values';

const MAX_DELAY = 10;

const mobileDelay = select({
  key: 'mobile_notification_delay',
  title: t.MOBILE_NOTIFICATION_DELAY,
  description: t.MOBILE_NOTIFICATION_DELAY_DESCRIPTION,
  ...accountSetting('afkTimeout'),

  useOptions: () =>
    Array.from({ length: MAX_DELAY }, (_, index) => ({
      id: String(index + 1),
      value: (index + 1) * 60,
      label: intl.formatToPlainString(t.DURATION_MINUTES, { minutes: index + 1 }),
    })),
});

const speechCommand = toggle({
  key: 'text_to_speech_command',
  title: t.TTS_COMMAND_SETTING_TITLE,

  useDescription: () =>
    intl.format(t.TTS_COMMAND_SETTING_DESCRIPTION, { onClick: () => openSettings('tts_playback_rate') }),

  ...accountSetting('enableTtsCommand'),
});

const spokenMessages = radio({
  key: 'text_to_speech_notifications',
  title: t.TTS_NOTIFICATIONS_SETTING_TITLE,
  description: t.TTS_NOTIFICATIONS_SETTING_DESCRIPTION,
  useIsShown: () => 'speechSynthesis' in window,
  ...deviceSetting(notifications, 'spokenMessages'),

  useOptions: () => [
    { name: intl.string(t.TTS_ALLS), value: 'all' },
    { name: intl.string(t.TTS_ONLY_CURRENT), value: 'current-channel' },
    { name: intl.string(t.TTS_NEVER), value: 'none' },
  ],
});

export const advancedCategory = category({
  key: 'notifications_advanced_category',
  title: t.NOTIFICATION_SETTINGS_ADVANCED,
  items: [
    accordion({
      key: 'notifications_advanced_accordion',
      title: t.SHOW_ADVANCED_NOTIFICATION_SETTINGS,
      expandedTitle: t.HIDE_ADVANCED_NOTIFICATION_SETTINGS,
      useDescription: () => describeItems([mobileDelay, speechCommand, spokenMessages], { isSentence: true }),
      items: [mobileDelay, speechCommand, spokenMessages],
    }),
  ],
});
