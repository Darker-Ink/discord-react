import { sounds, streamerMode } from '@discord/settings';
import { isStreamerModeHiding } from '@/shared/lib/streamerMode';
import { SOUND_FILES, type NotificationSound } from './soundFiles';

const VOLUME = 0.4;

/** Many messages at once make one sound. */
const MESSAGE_INTERVAL = 1000;

let lastMessageAt = -Infinity;
let preview: HTMLAudioElement | undefined;

const isOn = (name: NotificationSound) =>
  !sounds.get('isMuted') && !isStreamerModeHiding('mutesSounds') && sounds.get(name);

const play = (name: NotificationSound, volume = VOLUME) => {
  const audio = new Audio(SOUND_FILES[name]);

  audio.volume = volume;

  // Browsers don't allow it before the first click on the page.
  audio.play().catch(() => undefined);

  return audio;
};

export const playMessageSound = () => {
  const now = performance.now();

  if (isOn('message') && now - lastMessageAt >= MESSAGE_INTERVAL) {
    lastMessageAt = now;
    play('message');
  }
};

/** For a message in the channel that the user is looking at. Only some want to hear those too. */
export const playInViewSound = () => {
  if (isOn('message') && isOn('messageInView')) {
    play('messageInView');
  }
};

/** Plays it once, unless the user turned it off. */
export const playSound = (name: NotificationSound) => {
  if (isOn(name)) {
    play(name);
  }
};

/** A sound that goes on and on while it's wanted, like the ring of a call. It follows the settings. */
export const createSoundLoop = (name: NotificationSound) => {
  let isWanted = false;
  let audio: HTMLAudioElement | null = null;

  const update = () => {
    const shouldPlay = isWanted && isOn(name);

    if (shouldPlay && !audio) {
      audio = play(name, 1);
      audio.loop = true;
    } else if (!shouldPlay && audio) {
      audio.pause();
      audio = null;
    }
  };

  sounds.subscribe(name, update);
  sounds.subscribe('isMuted', update);
  streamerMode.subscribe('isOn', update);
  streamerMode.subscribe('mutesSounds', update);

  return (next: boolean) => {
    isWanted = next;
    update();
  };
};

export const stopSoundPreview = () => {
  preview?.pause();
  preview = undefined;
};

/** Plays it at full volume, also when it's off. The one before stops. */
export const previewSound = (name: NotificationSound) => {
  stopSoundPreview();

  if (!isStreamerModeHiding('mutesSounds')) {
    preview = play(name, 1);
  }
};
