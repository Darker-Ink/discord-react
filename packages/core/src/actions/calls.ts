import { Opcode, PRIVATE_CHANNEL_TYPES, Routes } from '@core/constants';
import type { ActionContext } from './context';

/** Calls in DMs and groups, without the connection for the sound. Joining one is `voice.join` with its channel. */
export const createCallActions = ({ rest, gateway, dispatcher, stores }: ActionContext) => {
  let openChannelId: string | null = null;

  /** Who to ring once the call exists. Null is everyone. */
  const waitingRings = new Map<string, string[] | null>();

  const connect = () => {
    const type = stores.channels.getState().channels[openChannelId ?? '']?.type;

    if (type !== undefined && PRIVATE_CHANNEL_TYPES.has(type)) {
      gateway.send(Opcode.CallConnect, { channel_id: openChannelId });
    }
  };

  const sendRing = (channelId: string, userIds: string[] | null) => {
    return rest.post(Routes.privateChannels.ring(channelId), { body: { recipients: userIds } });
  };

  dispatcher.subscribe('READY', connect);
  dispatcher.subscribe('RESUMED', connect);

  dispatcher.subscribe('CALL_CREATE', ({ channel_id: channelId }) => {
    const userIds = waitingRings.get(channelId);

    if (userIds !== undefined) {
      waitingRings.delete(channelId);

      // The call goes on without it.
      void sendRing(channelId, userIds).catch(() => undefined);
    }
  });

  dispatcher.subscribe('CALL_DELETE', ({ channel_id: channelId }) => waitingRings.delete(channelId));

  // They changed their mind before there was a call.
  dispatcher.subscribe('VOICE_CHANNEL_SELECT', ({ channelId }) => {
    if (channelId === null) {
      waitingRings.clear();
    }
  });

  dispatcher.subscribe('LOGOUT', () => {
    openChannelId = null;
    waitingRings.clear();
  });

  return {
    /** Call it when a DM or a group is opened, and with null when none is. Discord then sends the call in it. */
    openChannel: (channelId: string | null) => {
      if (channelId !== openChannelId) {
        openChannelId = channelId;
        connect();
      }
    },

    /** Whether someone's client would ring. Rejects when the user can't call them, like when they aren't friends. */
    isRingable: async (channelId: string) => {
      const { ringable } = await rest.get<{ ringable: boolean }>(Routes.privateChannels.call(channelId));

      return ringable;
    },

    /** Without ids it's everyone. Before there's a call, it waits for the user to join. */
    ring: async (channelId: string, userIds: string[] | null = null) => {
      const call = stores.calls.getState().calls[channelId];

      if (call && !call.isUnavailable) {
        await sendRing(channelId, userIds);

        return;
      }

      const waiting = waitingRings.get(channelId);

      waitingRings.set(channelId, userIds && waiting !== null ? [...new Set([...(waiting ?? []), ...userIds])] : null);
    },

    /** Moves the call to voice servers somewhere else. */
    setRegion: (channelId: string, region: string) => {
      return rest.patch(Routes.privateChannels.call(channelId), { body: { region } });
    },

    /** Without ids it's the user's own client. */
    stopRinging: (channelId: string, userIds?: string[]) => {
      return rest.post(Routes.privateChannels.stopRinging(channelId), { body: { recipients: userIds } });
    },
  };
};
