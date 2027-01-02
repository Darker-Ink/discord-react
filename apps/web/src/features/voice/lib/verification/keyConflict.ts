import type { RtcConnectionsState } from '@discord/core';

/** Whether someone has another key in a shared screen than in the call. Someone else could be listening in then. */
export const hasKeyConflict = ({ voice, streams }: RtcConnectionsState, userId: string) => {
  const key = voice?.encryption?.memberKeys[userId];

  return (
    key !== undefined &&
    Object.values(streams).some(({ encryption, userIds }) => {
      return userIds.includes(userId) && encryption !== null && encryption.memberKeys[userId] !== key;
    })
  );
};
