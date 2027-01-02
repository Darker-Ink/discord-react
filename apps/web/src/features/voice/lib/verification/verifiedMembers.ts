import { voiceEncryption } from '@discord/settings';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { forgetDevice } from '@/features/settings/pages/data-and-privacy/lib/verifiedDevices';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';

interface VerifiedOnceState {
  /** Keys that people only have for one call, by user id. These aren't saved. */
  keys: Record<string, string>;
}

const verifiedOnce = createStore<VerifiedOnceState>(() => ({ keys: {} }));

clearOnLogout(verifiedOnce);

/** Gives a function that says whether the user compared codes with the one who has a key. */
export const useVerifiedKeys = () => {
  const saved = voiceEncryption.use('verifiedDevices');
  const keysOfCall = useStore(verifiedOnce, ({ keys }) => keys);

  return (userId: string, key: string) => keysOfCall[userId] === key || saved[userId]?.[key] !== undefined;
};

/** How many other devices of theirs were verified. */
export const useVerifiedDeviceCount = (userId: string, key: string | null) => {
  const saved = voiceEncryption.use('verifiedDevices')[userId] ?? {};

  return key === null ? 0 : Object.keys(saved).filter((other) => other !== key).length;
};

/** `isPersistent` is for a key that they keep for the next calls. */
export const verifyKey = (userId: string, key: string, isPersistent: boolean) => {
  if (isPersistent) {
    const users = voiceEncryption.get('verifiedDevices');

    voiceEncryption.set('verifiedDevices', { ...users, [userId]: { ...users[userId], [key]: Date.now() } });
  } else {
    verifiedOnce.setState(({ keys }) => ({ keys: { ...keys, [userId]: key } }));
  }
};

export const clearVerifiedKey = (userId: string, key: string, isPersistent: boolean) => {
  if (isPersistent) {
    forgetDevice(userId, key);
  } else {
    verifiedOnce.setState(({ keys: { [userId]: _cleared, ...keys } }) => ({ keys }));
  }
};
