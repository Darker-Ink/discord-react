import { getUserSetting } from '@discord/core';
import { useClientStore } from './useClientStore';

/** Whether what people write with a friend request stays hidden. Teens have to turn it on. */
export const useHidesRequestNotes = () => {
  const isHidden = useClientStore('userSettings', ({ settings }) => getUserSetting(settings, 'hideFriendRequestNotes'));
  const isTeen = useClientStore('currentUser', ({ user }) => user?.nsfw_allowed === false);

  return isHidden ?? isTeen;
};
