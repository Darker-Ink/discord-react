import { getOwnPresence } from '@discord-react/core';
import type { APIProfileUser, StatusType } from 'discord-mana';
import { userModals } from '@/features/users/modals';
import { client } from '@/shared/lib/client';
import type { CustomStatus } from './customStatus';

const getSavedStatus = () => client.stores.userSettings.getState().settings?.status?.customStatus;

const getCurrentStatus = (): CustomStatus | undefined => {
  const saved = getSavedStatus();

  if (!saved) {
    return undefined;
  }

  const { text, emojiId, emojiName, expiresAtMs } = saved;
  const id = emojiId > 0n ? String(emojiId) : null;
  const known = Object.values(client.stores.guilds.getState().guilds).flatMap(({ emojis }) => emojis);

  return {
    text,
    emoji: emojiName
      ? { id, name: emojiName, animated: known.find((emoji) => emoji.id === id)?.animated ?? false }
      : null,
    expiresAt: expiresAtMs > 0n ? Number(expiresAtMs) : null,
  };
};

/** Lets the user write what they're up to. */
export const openCustomStatus = () => {
  const user = client.stores.currentUser.getState().user;

  if (!user) {
    return;
  }

  const { status } = getOwnPresence(client.stores.userSettings.getState().settings);

  void userModals.customStatus.open({
    user: user as APIProfileUser,
    onlineStatus: status as StatusType,
    current: getCurrentStatus(),
    onSave: (next) => client.settings.setCustomStatus(next),
  });
};
