import { intl, t } from '@discord/i18n';
import { stopSoundPreview } from '@/features/notifications';
import { category, link, list, related, toggle } from '@/features/settings/lib/nodes/define';
import { isMuted, soundToggle, useIsSoundOn } from '@/features/settings/lib/soundToggle';
import { accountSetting } from '@/features/settings/lib/values';

const focusMode = accountSetting('quietMode');

/** Focus mode keeps messages quiet. */
const useIsMessageOn = () => {
  const isOn = useIsSoundOn('message');
  const isFocused = focusMode.useValue();

  return isOn && !isFocused;
};

const newMessage = soundToggle({
  key: 'sounds_list_item_message1',
  title: t.NEW_MESSAGE,
  sound: 'message',
  useValue: useIsMessageOn,

  useIsDisabled: () => {
    const isEverythingMuted = isMuted.useValue();
    const isFocused = focusMode.useValue();

    return isEverythingMuted || isFocused;
  },

  useDisabledNotice: () =>
    focusMode.useValue() ? { type: 'warning', message: intl.string(t.QUIET_MODE_DISABLED_BY) } : undefined,
});

const messageInView = soundToggle({
  key: 'selected_channel_notifications',
  title: t.USER_SETTINGS_CURRENT_CHANNEL_NOTIFICATION_SETTING,
  sound: 'messageInView',

  useValue: () => {
    const isOn = useIsSoundOn('messageInView');
    const isMessageOn = useIsMessageOn();

    return isOn && isMessageOn;
  },

  useIsDisabled: () => !useIsMessageOn(),
});

const incomingRing = soundToggle({
  key: 'sounds_list_item_call_ringing',
  title: t.SOUND_INCOMING_RING,
  sound: 'incomingRing',
});

const muteEverything = toggle({
  key: 'disable_all_notification_sounds',
  title: t.SOUND_DISABLE_ALL,
  description: t.DISABLE_ALL_NOTIFICATION_SOUNDS_DESCRIPTION,
  ...isMuted,
});

const callSoundsLink = link({
  key: 'notifications_to_voice_and_video_sounds_navigator',
  to: 'sounds_category',
  description: t.USER_SETTINGS_VOICE_AND_VIDEO_SOUNDS_NAVIGATOR_DESCRIPTION,
  getSearchTerms: () => [intl.string(t.USER_SETTINGS_VOICE_AND_VIDEO_SOUNDS_NAVIGATOR_DESCRIPTION)],
});

export const soundsCategory = category({
  key: 'notifications_sounds_category',
  title: t.NOTIFICATION_SOUNDS,
  items: [
    list({
      key: 'notification_sounds_list',
      onShow: () => stopSoundPreview,
      items: [newMessage, messageInView, incomingRing, muteEverything],
    }),
    related({ key: 'notifications_sounds_related_settings', items: [callSoundsLink] }),
  ],
});
