import type { LogoutReason } from '@core/events';
import type { ActionContext } from './context';

/** Starting and ending a login, and keeping its token. */
export const createSession = ({ gateway, dispatcher, stores }: ActionContext) => {
  const end = (reason: LogoutReason) => {
    gateway.disconnect();
    dispatcher.dispatch('LOGOUT', { reason });
  };

  return {
    /** When an account is open already, this one takes its place. The other one stays logged in. */
    start: (token: string) => {
      if (stores.session.getState().token !== null) {
        end('switch');
      }

      dispatcher.dispatch('LOGIN', { token });
      gateway.connect(token);
    },

    end,

    /** For answers that come with a new token, like after a new password. The old one can stop working. */
    replaceToken: (token: string) => {
      if (stores.session.getState().token !== null) {
        dispatcher.dispatch('LOGIN', { token });
      }
    },
  };
};
