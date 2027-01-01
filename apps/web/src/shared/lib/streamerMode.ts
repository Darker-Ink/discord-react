import { streamerMode } from '@discord/settings';

type Effect = 'hidesPersonalInfo' | 'hidesInvites' | 'mutesSounds' | 'mutesNotifications' | 'hidesWindow';

/** Whether streamer mode is on and does this. */
export const isStreamerModeHiding = (effect: Effect) => streamerMode.get('isOn') && streamerMode.get(effect);

export const useStreamerMode = (effect: Effect) => {
  const isOn = streamerMode.use('isOn');
  const isChosen = streamerMode.use(effect);

  return isOn && isChosen;
};
