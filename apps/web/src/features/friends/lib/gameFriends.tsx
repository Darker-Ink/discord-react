import { getErrorMessage, type GameRelationship, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AccessibilityAnnouncer } from 'discord-mana';
import { defineAlert, defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { getDisplayName } from '@/shared/lib/names';

const failedModal = defineAlert(({ error }: { error: unknown }) => ({
  title: intl.string(t.GAME_FRIEND_REQUEST_FAILED_HEADER),
  subtitle: getErrorMessage(error) || intl.string(t.ERROR_OCCURRED_TRY_AGAIN),
}));

/** Says what was done for screen readers, or what went wrong. */
const run = async (action: () => Promise<unknown>, announcement: string) => {
  try {
    await action();
    AccessibilityAnnouncer.announce(announcement);
  } catch (error) {
    void failedModal.open({ error });
  }
};

export const acceptGameRequest = ({ id, application_id: applicationId }: GameRelationship) => {
  return run(
    () => client.gameFriends.accept(id, applicationId),
    intl.string(t.A11Y_ANNOUNCEMENT_GAME_FRIEND_ACCEPT_REQUEST),
  );
};

/** Turns down a request, or takes back the user's own. */
export const declineGameRequest = ({ id, application_id: applicationId }: GameRelationship) => {
  return run(
    () => client.gameFriends.remove(id, applicationId),
    intl.string(t.A11Y_ANNOUNCEMENT_GAME_FRIEND_CANCEL_REQUEST),
  );
};

export const removeGameFriend = defineConfirm(({ user, game }: { user: User; game: GameRelationship }) => ({
  title: intl.formatToPlainString(t.REMOVE_FRIEND_TITLE, { name: getDisplayName(user) }),
  subtitle: intl.format(t.REMOVE_FRIEND_CONFIRMATION, { name: getDisplayName(user) }),
  confirmText: intl.string(t.REMOVE_GAME_FRIEND),

  onConfirm: () => {
    void run(
      () => client.gameFriends.remove(game.id, game.application_id),
      intl.string(t.A11Y_ANNOUNCEMENT_GAME_FRIEND_REMOVED),
    );
  },
}));
