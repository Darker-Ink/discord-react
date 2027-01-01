import type { Loadable } from '@core/lib';
import type { ConnectedAccount, Consents, DataRequest } from '@core/types';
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

  /** What needs an age check where the user is, as `AgeGatedFeature`. Ask with `isBlockedByAge`. */
  ageGatedFeatures: number;

  /** Settings that start with what teens get, as `TeenDefault`. Ask with `hasTeenDefault`. */
  teenDefaults: number;

  /** What they let Discord do with their data. */
  consents: Consents;

  /** The last copy of their data they asked for, or null. Load it with `account.loadDataRequest`. */
  dataRequest: Loadable<DataRequest | null>;
}

const NOT_LOADED = { isLoading: false };

const EMPTY: AccountState = {
  requiredAction: null,
  connections: [],
  authenticatorTypes: [],
  countryCode: null,
  ageGatedFeatures: 0,
  teenDefaults: 0,
  consents: {},
  dataRequest: NOT_LOADED,
};

/** The address book of the user's phone. It's no account that can be shown. */
const CONTACTS = 'contacts';

const withoutContacts = (connections: ConnectedAccount[]) =>
  connections.filter(({ type }) => (type as string) !== CONTACTS);

export const createAccountStore = createEventStore<AccountState>({
  initialState: EMPTY,
  handlers: {
    READY: (_state, ready) => ({
      requiredAction: ready.requiredAction,
      connections: withoutContacts(ready.connectedAccounts),
      authenticatorTypes: ready.authenticatorTypes,
      countryCode: ready.countryCode,
      ageGatedFeatures: ready.ageGatedFeatures,
      teenDefaults: ready.teenDefaults,
      consents: ready.consents,
      dataRequest: NOT_LOADED,
    }),

    USER_REQUIRED_ACTION_UPDATE: (_state, { required_action: requiredAction }) => ({ requiredAction }),
    CONSENTS_CHANGE: (_state, { consents }) => ({ consents }),
    DATA_REQUEST_CHANGE: (_state, { request: dataRequest }) => ({ dataRequest }),
    CONNECTIONS_LOADED: (_state, { connections }) => ({ connections: withoutContacts(connections) }),

    USER_UPDATE: (state, { authenticator_types: authenticatorTypes }) => {
      return authenticatorTypes ? { authenticatorTypes } : state;
    },

    LOGOUT: () => EMPTY,
  },
});
