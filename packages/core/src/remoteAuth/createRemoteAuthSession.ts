import { createHeartbeat } from '@core/gateway/createHeartbeat';
import { toBase64Url } from '@core/lib';
import { createKeyPair } from './createKeyPair';
import { parseUser } from './parseUser';
import type { RemoteAuthPayload, RemoteAuthState } from './types';

const VERSION = 2;

interface SessionOptions {
  endpoint: string;
  onChange: (state: RemoteAuthState) => void;

  /** The user confirmed the login. */
  onTicket: (ticket: string, decrypt: (encrypted: string) => Promise<string>) => Promise<void>;

  /** The user said no. */
  onCancel: () => void;

  /** Not called after `close`. */
  onFail: () => void;
}

/** One WebSocket with one QR code. https://docs.discord.food/remote-authentication/desktop */
export const createRemoteAuthSession = ({ endpoint, onChange, onTicket, onCancel, onFail }: SessionOptions) => {
  const socket = new WebSocket(`${endpoint}/?v=${VERSION}`);
  const keys = createKeyPair();

  let heartbeat: ReturnType<typeof createHeartbeat> | undefined;
  let isClosed = false;

  const send = (payload: { op: string; [field: string]: string }) => {
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(payload));
    }
  };

  const close = () => {
    isClosed = true;
    heartbeat?.stop();
    socket.close();
  };

  const fail = () => {
    if (!isClosed) {
      close();
      onFail();
    }
  };

  const update = (state: RemoteAuthState) => {
    if (!isClosed) {
      onChange(state);
    }
  };

  const handlePayload = async (payload: RemoteAuthPayload) => {
    const { fingerprint, publicKey, decrypt, decryptText } = await keys;

    // Making the keys takes a while.
    if (isClosed) {
      return;
    }

    switch (payload.op) {
      case 'hello':
        heartbeat = createHeartbeat({
          interval: payload.heartbeat_interval,
          beat: () => send({ op: 'heartbeat' }),
          onTimeout: fail,
        });

        send({ op: 'init', encoded_public_key: publicKey });

        break;

      case 'heartbeat_ack':
        heartbeat?.acknowledge();

        break;

      case 'nonce_proof':
        send({ op: 'nonce_proof', nonce: toBase64Url(await decrypt(payload.encrypted_nonce)) });

        break;

      case 'pending_remote_init':
        // Someone in between could have replaced the key with their own.
        if (payload.fingerprint !== fingerprint) {
          throw new Error('The fingerprint is not the one of this key');
        }

        update({ step: 'ready', url: `https://discord.com/ra/${fingerprint}` });

        break;

      case 'pending_ticket':
        update({ step: 'scanned', user: parseUser(await decryptText(payload.encrypted_user_payload)) });

        break;

      case 'pending_login':
        update({ step: 'logging-in' });

        // Discord closes the connection now, which isn't a problem anymore.
        close();
        await onTicket(payload.ticket, decryptText);

        break;

      case 'cancel':
        close();
        onCancel();

        break;
    }
  };

  socket.addEventListener('message', ({ data }: MessageEvent<string>) => {
    if (!isClosed) {
      handlePayload(JSON.parse(data)).catch(fail);
    }
  });

  socket.addEventListener('close', fail);
  keys.catch(fail);

  return { close };
};

export type RemoteAuthSession = ReturnType<typeof createRemoteAuthSession>;
