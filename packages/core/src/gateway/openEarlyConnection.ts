import type { ClientProperties } from '@core/clientProperties';
import { Opcode } from '@core/constants';
import { createIdentify } from './createIdentify';
import { getSocketUrl, openSocket } from './openSocket';

/** A connection that was opened before the app was there. */
export interface OpenedSocket {
  socket: WebSocket;

  /** It's logged in already, so the gateway doesn't expect another identify. */
  isIdentified: boolean;

  /** What arrived meanwhile, oldest first. */
  messages: MessageEvent<string | ArrayBuffer>[];
}

interface EarlyConnectionOptions {
  /** The address of the gateway. */
  gateway: string;

  token: string;
  properties: ClientProperties;
}

/**
 * Connects and logs in while the app still loads, like Discord's "fast connect", and keeps everything that arrives for
 * the app.
 */
export const openEarlyConnection = ({ gateway, token, properties }: EarlyConnectionOptions) => {
  const url = getSocketUrl(gateway);
  const socket = openSocket(url);
  const messages: OpenedSocket['messages'] = [];

  let isIdentified = false;

  const identify = () => {
    const data = createIdentify(token, { ...properties, is_fast_connect: true });

    socket.send(JSON.stringify({ op: Opcode.Identify, d: data }));
    isIdentified = true;
  };

  const keep = (event: OpenedSocket['messages'][number]) => void messages.push(event);

  socket.addEventListener('open', identify);
  socket.addEventListener('message', keep);

  return {
    /** Hands the connection over. Null when it's for something else or it has ended, so that the app opens its own. */
    take: (wantedUrl: string, wantedToken: string): OpenedSocket | null => {
      const isUsable = socket.readyState === WebSocket.CONNECTING || socket.readyState === WebSocket.OPEN;

      socket.removeEventListener('open', identify);
      socket.removeEventListener('message', keep);

      if (isUsable && url === wantedUrl && token === wantedToken) {
        return { socket, isIdentified, messages };
      }

      socket.close(1000);

      return null;
    },
  };
};

export type EarlyConnection = ReturnType<typeof openEarlyConnection>;
