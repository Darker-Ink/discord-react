import { getPresenceStatus, StatusTypes, type APIPresence } from 'discord-mana';

/** Whether someone is online, also while they stream: some lists don't show that on the avatar. */
export const getPlainStatus = (presence: APIPresence | null | undefined) => {
  const { status } = getPresenceStatus(presence);

  return status === StatusTypes.STREAMING ? ((presence?.status as typeof status | undefined) ?? status) : status;
};
