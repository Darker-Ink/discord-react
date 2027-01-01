import { useClientStore } from './useClientStore';

/** How many requests wait for an answer, with the ones from games. */
export const useFriendRequestCount = () => {
  const count = useClientStore('friends', ({ incoming }) => incoming.length);
  const gameCount = useClientStore('gameFriends', ({ incoming }) => incoming.length);

  return count + gameCount;
};
