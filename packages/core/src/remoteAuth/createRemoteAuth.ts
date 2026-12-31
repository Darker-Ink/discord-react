import { getRetryDelay } from '@core/lib';
import { createRemoteAuthSession, type RemoteAuthSession } from './createRemoteAuthSession';
import type { RemoteAuthState } from './types';

const RETRY_DELAYS = { first: 1500, longest: 30_000 };

interface RemoteAuthOptions {
  endpoint: string;
  onChange: (state: RemoteAuthState) => void;

  /** Resolves with the token, still encrypted. */
  exchangeTicket: (ticket: string) => Promise<string>;

  onToken: (token: string) => void;
}

/** The login with a QR code. There's a new code when one runs out, and after problems with the connection. */
export const createRemoteAuth = ({ endpoint, onChange, exchangeTicket, onToken }: RemoteAuthOptions) => {
  let session: RemoteAuthSession | null = null;
  let retries = 0;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let isClosed = false;

  const retry = () => {
    if (isClosed) {
      return;
    }

    onChange({ step: 'connecting' });
    clearTimeout(retryTimer);
    retryTimer = setTimeout(open, getRetryDelay(retries, RETRY_DELAYS));
    retries += 1;
  };

  const open = () => {
    clearTimeout(retryTimer);
    session?.close();
    onChange({ step: 'connecting' });

    session = createRemoteAuthSession({
      endpoint,

      onChange: (state) => {
        // The connection works. It still closes when the code runs out.
        if (state.step === 'ready') {
          retries = 0;
        }

        onChange(state);
      },

      onTicket: async (ticket, decrypt) => {
        try {
          const token = await decrypt(await exchangeTicket(ticket));

          if (!isClosed) {
            onToken(token);
          }
        } catch {
          retry();
        }
      },

      onCancel: open,
      onFail: retry,
    });
  };

  open();

  return {
    /** Forgets who scanned the code, and makes a new one. */
    restart: open,

    close: () => {
      isClosed = true;
      clearTimeout(retryTimer);
      session?.close();
    },
  };
};

export type RemoteAuth = ReturnType<typeof createRemoteAuth>;
