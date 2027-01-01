import { sounds } from '@discord/settings';
import messageInViewSound from '@/features/notifications/assets/message-in-view.mp3';
import messageSound from '@/features/notifications/assets/message.mp3';
import ringSound from '@/features/notifications/assets/ring.mp3';

const SOUNDS = { message: messageSound, messageInView: messageInViewSound, incomingRing: ringSound };

export type NotificationSound = keyof typeof SOUNDS;

const VOLUME = 0.4;

/** Many messages at once make one sound. */
const MESSAGE_INTERVAL = 1000;

let lastMessageAt = -Infinity;
let preview: HTMLAudioElement | undefined;

const play = (name: NotificationSound, volume = VOLUME) => {
  const audio = new Audio(SOUNDS[name]);

  audio.volume = volume;

  // Browsers don't allow it before the first click on the page.
  audio.play().catch(() => undefined);

  return audio;
};

export const playMessageSound = () => {
  const now = performance.now();

  if (!sounds.get('isMuted') && sounds.get('message') && now - lastMessageAt >= MESSAGE_INTERVAL) {
    lastMessageAt = now;
    play('message');
  }
};

/** For a message in the channel that the user is looking at. Only some want to hear those too. */
export const playInViewSound = () => {
  if (!sounds.get('isMuted') && sounds.get('message') && sounds.get('messageInView')) {
    play('messageInView');
  }
};

export const stopSoundPreview = () => {
  preview?.pause();
  preview = undefined;
};

/** Plays it at full volume, also when it's off. The one before stops. */
export const previewSound = (name: NotificationSound) => {
  stopSoundPreview();
  preview = play(name, 1);
};
