import { client } from './client';

/** What the user can do in a channel right now, for outside of React. `usePermissions` follows the changes. */
export const getPermissions = (channelId: string | null | undefined) => {
  const permissions = client.permissions.getChannel(channelId ?? '');

  return { can: (permission: bigint) => (permissions & permission) === permission };
};
