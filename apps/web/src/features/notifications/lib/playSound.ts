import { sounds } from '@discord-react/settings';
import messageInViewSound from '@/features/notifications/assets/message-in-view.mp3';
import messageSound from '@/features/notifications/assets/message.mp3';

const SOUNDS = { message: messageSound, messageInView: messageInViewSound };

const VOLUME = 0.4;

/** Many messages at once make one sound. */
const MESSAGE_INTERVAL = 1000;

let lastMessageAt = -Infinity;

const play = (name: keyof typeof SOUNDS) => {
  const audio = new Audio(SOUNDS[name]);

  audio.volume = VOLUME;

  // Browsers don't allow it before the first click on the page.
  audio.play().catch(() => undefined);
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
