import type { FriendRequestOptions } from '@discord/core';
import { userModals } from '@/features/users/modals';
import { getUserTag, type Person } from '@/shared/lib/names';
import { client } from '@/shared/lib/client';
import * as actions from './actions';
import { describeBlockError, describeFriendRequestError, needsConfirmation } from './relationshipErrors';

/** Says in a modal why a friend request didn't work. */
export const explainFriendRequestError = (error: unknown, username: string) => {
  const alert = describeFriendRequestError(error, username);

  if (alert) {
    void userModals.relationshipFailed.open(alert);
  }
};

const request = async (user: Person, options: FriendRequestOptions) => {
  try {
    await client.relationships.add(user.id, options);

    return true;
  } catch (error) {
    if (needsConfirmation(error)) {
      askAboutStranger(user, options);
    } else {
      explainFriendRequestError(error, getUserTag(user));
    }

    return false;
  }
};

/** After they said that they're sure. */
export const acceptStranger = (user: Person, options: FriendRequestOptions = {}) => {
  return request(user, { ...options, confirmStranger: true });
};

const askAboutStranger = (user: Person, options: FriendRequestOptions) => {
  void userModals.acceptStranger.open({ onConfirm: () => void acceptStranger(user, options) });
};

/**
 * Sends a friend request, or accepts theirs. It asks first when Discord doesn't know how they could know each other.
 * Gives back whether it worked, after showing what went wrong.
 */
export const addFriend = async (user: Person, options: FriendRequestOptions = {}) => {
  const isStranger = client.stores.relationships.getState().relationships[user.id]?.stranger_request;

  if (isStranger) {
    askAboutStranger(user, options);

    return false;
  }

  // Discord only asks about strangers itself while it isn't known that they're one.
  return request(user, isStranger === false ? { ...options, confirmStranger: true } : options);
};

/** Says to Discord that it didn't ask about strangers yet. */
export const acceptFriend = (user: Person, options: FriendRequestOptions = {}) => {
  return addFriend(user, { ...options, confirmStranger: false });
};

export const blockUser = async (user: Person) => {
  try {
    await actions.blockUser(user);
  } catch (error) {
    void userModals.relationshipFailed.open(describeBlockError(error));
  }
};
