import { client } from '@/shared/lib/client';
import { getUserTag, type Person } from '@/shared/lib/names';
import { userModals } from '@/features/users/modals';
import { needsConfirmation, showRequestError } from './friendRequestErrors';
import { acceptStranger } from './relationships';

/** Sends a friend request, or accepts theirs. Gives back whether it worked, after showing what went wrong. */
export const addFriend = async (user: Person) => {
  try {
    await client.relationships.add(user.id);

    return true;
  } catch (error) {
    if (needsConfirmation(error)) {
      void userModals.acceptStranger.open({ onConfirm: () => void acceptStranger(user) });
    } else {
      void showRequestError(error, getUserTag(user));
    }

    return false;
  }
};
