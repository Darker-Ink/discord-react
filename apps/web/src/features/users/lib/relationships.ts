import { userModals } from '@/features/users/modals';
import type { Person } from '@/shared/lib/names';
import { client } from '@/shared/lib/client';
import * as actions from './actions';
import { describeBlockError, describeFriendRequestError, needsConfirmation } from './relationshipErrors';

const explainFailure = (error: unknown, { username }: Person) => {
  const alert = describeFriendRequestError(error, username);

  if (alert) {
    void userModals.relationshipFailed.open(alert);
  }
};

export const sendFriendRequest = async (user: Person) => {
  try {
    await client.relationships.add(user.id);
  } catch (error) {
    explainFailure(error, user);
  }
};

/** After they said that they're sure. */
export const acceptStranger = async (user: Person) => {
  try {
    await client.relationships.add(user.id, { confirmStranger: true });
  } catch (error) {
    explainFailure(error, user);
  }
};

/** Asks first when Discord doesn't know how they could know each other. */
export const acceptFriendRequest = async (user: Person) => {
  try {
    await client.relationships.add(user.id, { confirmStranger: false });
  } catch (error) {
    if (needsConfirmation(error)) {
      void userModals.acceptStranger.open({ onConfirm: () => void acceptStranger(user) });
    } else {
      explainFailure(error, user);
    }
  }
};

export const blockUser = async (user: Person) => {
  try {
    await actions.blockUser(user);
  } catch (error) {
    void userModals.relationshipFailed.open(describeBlockError(error));
  }
};
