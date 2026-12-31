/**
 * The order of a group DM's people, for its name and its avatar. Looks random, but it's the same for everyone. Losing
 * the last digits of the ids is part of it.
 */
export const sortRecipients = (userIds: string[], channelId: string) => {
  const getKey = (userId: string) => Number(userId) ^ Number(channelId);

  return userIds.toSorted((a, b) => getKey(a) - getKey(b));
};
