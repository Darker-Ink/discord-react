import { HOUR, Routes, SECOND } from '@core/constants';
import type { ActionContext } from './context';

const BATCH_DELAY = 3 * SECOND;

/** Invites to a party don't work for longer. */
const INVITE_AGE = 6 * HOUR;

export interface PartyInvite {
  /** The one who invited. */
  userId: string;

  applicationId: string;
  partyId: string;
  messageId: string;
  channelId: string;
}

const getKey = ({ applicationId, partyId }: PartyInvite) => `${applicationId}:${partyId}`;

export const createPresenceActions = ({ rest, dispatcher }: ActionContext) => {
  /** Party to when its updates end. */
  const watched = new Map<string, number>();

  let wanted: PartyInvite[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;

  const send = async () => {
    const invites = wanted;

    wanted = [];

    const subscriptions = invites.map((invite) => ({
      user_id: invite.userId,
      application_id: invite.applicationId,
      party_id: invite.partyId,
      message_id: invite.messageId,
      channel_id: invite.channelId,
    }));

    try {
      await rest.post(Routes.users.subscribeToActivities, {
        body: { subscriptions },
        retries: 1,
        waitsForRateLimits: true,
      });
    } catch {
      // It's asked for again the next time the message is shown.
      invites.forEach((invite) => watched.delete(getKey(invite)));
    }
  };

  const forget = () => {
    clearTimeout(timer);
    wanted = [];
    watched.clear();
  };

  dispatcher.subscribe('READY', forget);
  dispatcher.subscribe('RESUMED', forget);
  dispatcher.subscribe('LOGOUT', forget);

  return {
    /**
     * Keeps the activity of someone up to date whose invite to a game is in a message, to show how full their party is.
     * Call it when the message is shown, and again after a reconnect. `sentAt` is in milliseconds.
     */
    watchParty: (invite: PartyInvite, sentAt: number) => {
      const now = Date.now();
      const key = getKey(invite);

      if (sentAt + INVITE_AGE < now || (watched.get(key) ?? 0) > now) {
        return;
      }

      watched.set(key, now + INVITE_AGE);
      wanted.push(invite);
      clearTimeout(timer);
      timer = setTimeout(() => void send(), BATCH_DELAY);
    },
  };
};
