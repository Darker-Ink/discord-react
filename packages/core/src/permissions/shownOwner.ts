import { Permissions } from '@core/constants';
import type { Guild } from '@core/types';

/** Who gets the crown in member lists. Nobody does when a role with every permission has its own group. */
export const getShownOwnerId = ({ roles, owner_id: ownerId }: Guild) => {
  const hasAdminGroup = Object.values(roles).some(({ hoist, permissions }) => {
    return hoist && Boolean(BigInt(permissions) & Permissions.Administrator);
  });

  return hasAdminGroup ? null : ownerId;
};
