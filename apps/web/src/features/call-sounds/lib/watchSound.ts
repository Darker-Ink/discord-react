import { playSound, type NotificationSound } from '@/features/notifications';
import { client } from '@/shared/lib/client';

type StoreName = keyof typeof client.stores;

/** Plays a sound when something changed. One event can change more than one store, so it looks once all of them did. */
export const watchSound = <Value>(
  storeNames: StoreName[],
  read: () => Value,
  getSound: (next: Value, previous: Value) => NotificationSound | null,
) => {
  let previous = read();
  let isWaiting = false;

  const check = () => {
    const next = read();
    const sound = getSound(next, previous);

    isWaiting = false;
    previous = next;

    if (sound) {
      playSound(sound);
    }
  };

  const schedule = () => {
    if (!isWaiting) {
      isWaiting = true;
      queueMicrotask(check);
    }
  };

  storeNames.forEach((name) => client.stores[name].subscribe(schedule));
};
