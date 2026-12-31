import type { Channel, User } from '@discord-react/core';
import { useClientStore } from './useClientStore';

const NOBODY: string[] = [];

/** The other people in a DM or group DM. */
export const useRecipients = (channel: Channel | undefined): (User | undefined)[] => {
  const ids = channel?.recipient_ids ?? NOBODY;

  return useClientStore('users', ({ users }) => ids.map((id) => users[id]));
};
