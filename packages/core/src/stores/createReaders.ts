import { createPermissionReader } from '@core/permissions';
import { createMentionRules, createUnreadReader } from '@core/unreads';

type UsedStores = Parameters<typeof createPermissionReader>[0] &
  Parameters<typeof createUnreadReader>[0] &
  Parameters<typeof createMentionRules>[0];

/** What answers questions from several stores. They don't keep anything themselves. */
export const createReaders = (stores: UsedStores) => {
  const permissions = createPermissionReader(stores);
  const unreads = createUnreadReader(stores, permissions);

  return { permissions, unreads, mentions: createMentionRules(stores, { permissions, unreads }) };
};
