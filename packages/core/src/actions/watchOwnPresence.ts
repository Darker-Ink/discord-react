import { Opcode, SECOND } from '@core/constants';
import { isEqual, limitCalls } from '@core/lib';
import type { ActionContext } from './context';

/** Discord closes the connection when it gets more. */
const LIMIT = { calls: 5, every: 20 * SECOND };

/** Every session tells the gateway its own presence, also when the status was changed somewhere else. */
export const watchOwnPresence = ({ gateway, dispatcher, stores }: ActionContext) => {
  let sent: unknown;

  const getPayload = () => {
    const { status, idleSince, localActivities, isAfk } = stores.ownPresence.getState();

    return { status, since: idleSince ?? 0, activities: localActivities, afk: isAfk };
  };

  const needsSending = () => {
    return stores.session.getState().connection === 'connected' && !isEqual(getPayload(), sent);
  };

  const send = limitCalls(() => {
    if (needsSending()) {
      sent = getPayload();
      gateway.send(Opcode.PresenceUpdate, sent);
    }
  }, LIMIT);

  const update = () => {
    if (needsSending()) {
      send();
    }
  };

  stores.ownPresence.subscribe(update);

  // A new session has no presence. One that was resumed may have missed a change.
  dispatcher.subscribe('READY', () => {
    sent = undefined;
  });

  dispatcher.subscribe('CONNECTION_STATE_CHANGE', ({ state }) => {
    if (state === 'connected') {
      update();
    }
  });
};
