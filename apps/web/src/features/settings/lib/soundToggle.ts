import { intl, t, type PlainMessage } from '@discord/i18n';
import { sounds } from '@discord/settings';
import { previewSound, type NotificationSound } from '@/features/notifications';
import { toggle } from './nodes/define';
import type { ToggleInput } from './nodes/types';
import { deviceSetting } from './values';

export const isMuted = deviceSetting(sounds, 'isMuted');

/** While everything is muted, all switches look off. */
export const useIsSoundOn = (sound: NotificationSound) => {
  const isOn = deviceSetting(sounds, sound).useValue();
  const isEverythingMuted = isMuted.useValue();

  return isOn && !isEverythingMuted;
};

interface SoundInput extends Partial<ToggleInput> {
  key: string;
  title: PlainMessage;
  sound: NotificationSound;
}

/** Turns one sound off, with a link to hear it. */
export const soundToggle = ({ sound, ...input }: SoundInput) =>
  toggle({
    useDescription: () =>
      intl.format(t.USER_SETTINGS_NOTIFICATIONS_PREVIEW_SOUND_LINK, { onClick: () => previewSound(sound) }),

    useIsDisabled: isMuted.useValue,
    ...deviceSetting(sounds, sound),
    useValue: () => useIsSoundOn(sound),
    ...input,
  });
