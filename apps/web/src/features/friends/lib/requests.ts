import { intl, t } from '@discord/i18n';
import { AccessibilityAnnouncer } from 'discord-mana';
import { addFriend, declineRequest } from '@/features/users';
import { acceptGameRequest, declineGameRequest } from './gameFriends';
import type { Person } from './people';

const LOCATION = { location: 'Friends' };

export const acceptRequest = async ({ user, game }: Person) => {
  if (game) {
    await acceptGameRequest(game);
  } else if (await addFriend(user, LOCATION)) {
    AccessibilityAnnouncer.announce(intl.string(t.A11Y_ANNOUNCEMENT_FRIEND_ACCEPT_REQUEST));
  }
};

/** Turns down a request, or takes back the user's own. */
export const removeRequest = ({ user, game }: Person) => {
  return game ? declineGameRequest(game) : declineRequest(user.id, LOCATION);
};
