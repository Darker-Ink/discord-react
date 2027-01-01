import { intl, t, type PlainMessage } from '@discord/i18n';
import { sounds } from '@discord/settings';
import { previewSound, stopSoundPreview, type NotificationSound } from '@/features/notifications';
import { category, link, list, related, toggle } from '@/features/settings/lib/nodes/define';
import type { ToggleInput } from '@/features/settings/lib/nodes/types';
import { accountSetting, deviceSetting } from '@/features/settings/lib/values';

const isMuted = deviceSetting(sounds, 'isMuted');
const focusMode = accountSetting('quietMode');

/** While everything is muted, all switches look off. */
const useIsOn = (sound: NotificationSound) => {
  const isOn = deviceSetting(sounds, sound).useValue();
  const isEverythingMuted = isMuted.useValue();

  return isOn && !isEverythingMuted;
};

/** Focus mode keeps messages quiet. */
const useIsMessageOn = () => {
  const isOn = useIsOn('message');
  const isFocused = focusMode.useValue();

  return isOn && !isFocused;
};

interface SoundInput extends Partial<ToggleInput> {
  key: string;
  title: PlainMessage;
  sound: NotificationSound;
}

const soundToggle = ({ sound, ...input }: SoundInput) =>
  toggle({
    useDescription: () =>
      intl.format(t.USER_SETTINGS_NOTIFICATIONS_PREVIEW_SOUND_LINK, { onClick: () => previewSound(sound) }),

    useIsDisabled: isMuted.useValue,
    ...deviceSetting(sounds, sound),
    useValue: () => useIsOn(sound),
    ...input,
  });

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
    const isOn = useIsOn('messageInView');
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
