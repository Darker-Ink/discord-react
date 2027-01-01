import type { User } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { AccessibilityAnnouncer } from 'discord-mana';
import { addFriend, declineRequest } from '@/features/users';

const LOCATION = { location: 'Friends' };

export const acceptRequest = async (user: User) => {
  if (await addFriend(user, LOCATION)) {
    AccessibilityAnnouncer.announce(intl.string(t.A11Y_ANNOUNCEMENT_FRIEND_ACCEPT_REQUEST));
  }
};

/** Turns down a request, or takes back the user's own. */
export const removeRequest = (userId: string) => declineRequest(userId, LOCATION);
