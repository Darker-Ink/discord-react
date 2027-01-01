import type { ConnectedAccount } from '@core/types';
import { createEventStore } from './createEventStore';

/** About the user's own account. Their user is in `currentUser` and their settings are in `userSettings`. */
export interface AccountState {
  /** What they have to do before they can go on, like verifying their email. See `RequiredAction`. */
  requiredAction: string | null;

  /** Accounts on other services. */
  connections: ConnectedAccount[];

  /** The kinds of two-factor authentication that are set up, as `AuthenticatorType`. */
  authenticatorTypes: number[];

  /** Where Discord thinks the user is, like `US`. */
  countryCode: string | null;
}

const EMPTY: AccountState = { requiredAction: null, connections: [], authenticatorTypes: [], countryCode: null };

/** The address book of the user's phone. It's no account that can be shown. */
const CONTACTS = 'contacts';

const withoutContacts = (connections: ConnectedAccount[]) =>
  connections.filter(({ type }) => (type as string) !== CONTACTS);

export const createAccountStore = createEventStore<AccountState>({
  initialState: EMPTY,
  handlers: {
    READY: (_state, { requiredAction, connectedAccounts, authenticatorTypes, countryCode }) => ({
      requiredAction,
      connections: withoutContacts(connectedAccounts),
      authenticatorTypes,
      countryCode,
    }),

    USER_REQUIRED_ACTION_UPDATE: (_state, { required_action: requiredAction }) => ({ requiredAction }),
    CONNECTIONS_LOADED: (_state, { connections }) => ({ connections: withoutContacts(connections) }),

    USER_UPDATE: (state, { authenticator_types: authenticatorTypes }) => {
      return authenticatorTypes ? { authenticatorTypes } : state;
    },

    LOGOUT: () => EMPTY,
  },
});
