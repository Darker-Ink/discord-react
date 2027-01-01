import { FriendSourceFlags } from '@discord/core';

const ALL = FriendSourceFlags.Everyone | FriendSourceFlags.MutualFriends | FriendSourceFlags.MutualGuilds;

export type FriendSource = keyof typeof FriendSourceFlags;

/** Who can send friend requests. Everyone only counts together with the others. */
export const allows = (flags: number, source: FriendSource) => {
  const wanted = source === 'Everyone' ? ALL : FriendSourceFlags[source];

  return (flags & wanted) === wanted;
};

/** Turning everyone on turns on the others, and turning one of those off also turns off everyone. */
export const withSource = (flags: number, source: FriendSource, isAllowed: boolean) => {
  if (source === 'Everyone') {
    return isAllowed ? ALL : ALL & ~FriendSourceFlags.Everyone;
  }

  return isAllowed
    ? flags | FriendSourceFlags[source]
    : flags & ~(FriendSourceFlags[source] | FriendSourceFlags.Everyone);
};
