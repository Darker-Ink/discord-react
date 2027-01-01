import { MessageActivityType, type Activity } from '@discord/core';
import { client } from '@/shared/lib/client';

/** Asks everyone in a channel to listen along with the user. */
export const sendListenInvite = (channelId: string, { party, session_id: otherSessionId }: Activity) => {
  // Music of this device doesn't have a session yet.
  const sessionId = otherSessionId ?? client.stores.sessions.getState().ownId;

  if (party?.id && sessionId) {
    void client.messages.send(channelId, {
      content: '',
      activity: { type: MessageActivityType.Listen, party_id: party.id, session_id: sessionId },
    });
  }
};
