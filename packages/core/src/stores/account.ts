import { AuthenticatorType, ReviewStatus } from '@core/constants';
import type { Loadable } from '@core/lib';
import type { AdDataLocks } from '@core/gateway/normalize/ready';
import type {
  AccountStanding,
  AuthSession,
  Classification,
  ConnectedAccount,
  Consents,
  DataRequest,
  EmailSettings,
  SecurityKey,
} from '@core/types';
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

  /** The last copy of their data they asked for, or null. Load it with `account.loadDataRequest`. */
  dataRequest: Loadable<DataRequest | null>;

  /** What they let Discord do with their data, by `Consent`. */
  consents: Consents;

  /** At first only some are known. `account.loadConsents` gets the rest. */
  hasAllConsents: boolean;

  /** What they can't change about data for ads. */
  adDataLocks: AdDataLocks;

  /** Which mails they want. Load it with `account.loadEmailSettings`. */
  emailSettings: EmailSettings | null;

  /** The devices that are logged in. Load them with `account.loadSessions`. */
  authSessions: Loadable<AuthSession[]>;

  /** Which of them this one is. */
  authSessionId: string | null;

  /** Load them with `account.loadSecurityKeys`. */
  securityKeys: Loadable<SecurityKey[]>;

  /** Load it with `account.loadStanding`. */
  standing: Loadable<AccountStanding>;
}

const NO_LOCKS: AdDataLocks = { activity: false, thirdParty: false };

const NOT_LOADED = { isLoading: false };

const EMPTY: AccountState = {
  requiredAction: null,
  connections: [],
  authenticatorTypes: [],
  countryCode: null,
  ageGatedFeatures: 0,
  teenDefaults: 0,
  dataRequest: NOT_LOADED,
  consents: {},
  hasAllConsents: false,
  adDataLocks: NO_LOCKS,
  emailSettings: null,
  authSessions: NOT_LOADED,
  authSessionId: null,
  securityKeys: NOT_LOADED,
  standing: NOT_LOADED,
};

/** The address book of the user's phone. It's no account that can be shown. */
const CONTACTS = 'contacts';

const withoutContacts = (connections: ConnectedAccount[]) =>
  connections.filter(({ type }) => (type as string) !== CONTACTS);

const updateValue = <Value>(loadable: Loadable<Value>, update: (value: Value) => Value): Loadable<Value> => {
  return loadable.value === undefined ? loadable : { ...loadable, value: update(loadable.value) };
};

const updateKeys = (
  state: AccountState,
  { type }: { type: number },
  update: (keys: SecurityKey[]) => SecurityKey[],
): Partial<AccountState> => {
  return type === AuthenticatorType.SecurityKey ? { securityKeys: updateValue(state.securityKeys, update) } : {};
};

const markAsReviewed = (classifications: Classification[], reviewedId: string) =>
  classifications.map((classification) => {
    return classification.id === reviewedId
      ? { ...classification, appeal_status: { status: ReviewStatus.Pending } }
      : classification;
  });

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
      dataRequest: NOT_LOADED,
      consents: ready.consents,
      hasAllConsents: false,
      adDataLocks: ready.adDataLocks,
      emailSettings: null,
      authSessionId: ready.authSessionId,
    }),

    USER_REQUIRED_ACTION_UPDATE: (_state, { required_action: requiredAction }) => ({ requiredAction }),
    DATA_REQUEST_CHANGE: (_state, { request: dataRequest }) => ({ dataRequest }),
    CONSENTS_CHANGE: (_state, { consents }) => ({ consents, hasAllConsents: true }),
    EMAIL_SETTINGS_CHANGE: (_state, { settings: emailSettings }) => ({ emailSettings }),

    AUTH_SESSIONS_CHANGE: (_state, { sessions: authSessions }) => ({ authSessions }),
    AUTH_SESSION_CHANGE: (state, { auth_session_id_hash: id }) => ({ authSessionId: id ?? state.authSessionId }),

    AUTH_SESSIONS_LOGGED_OUT: ({ authSessions }, { sessionIds }) => ({
      authSessions: updateValue(authSessions, (sessions) =>
        sessions.filter(({ id_hash: id }) => !sessionIds.includes(id)),
      ),
    }),

    SECURITY_KEYS_CHANGE: (_state, { keys: securityKeys }) => ({ securityKeys }),

    AUTHENTICATOR_CREATE: (state, added) => {
      return updateKeys(state, added, (keys) => (keys.some(({ id }) => id === added.id) ? keys : [...keys, added]));
    },

    AUTHENTICATOR_UPDATE: (state, changed) => {
      return updateKeys(state, changed, (keys) => keys.map((key) => (key.id === changed.id ? changed : key)));
    },

    AUTHENTICATOR_DELETE: (state, removed) => {
      return updateKeys(state, removed, (keys) => keys.filter(({ id }) => id !== removed.id));
    },

    ACCOUNT_STANDING_CHANGE: (_state, { standing }) => ({ standing }),

    REVIEW_REQUESTED: ({ standing }, { classificationId }) => ({
      standing: updateValue(standing, (value) => ({
        ...value,
        classifications: markAsReviewed(value.classifications, classificationId),
        guild_classifications: markAsReviewed(value.guild_classifications ?? [], classificationId),
      })),
    }),

    CONNECTIONS_LOADED: (_state, { connections }) => ({ connections: withoutContacts(connections) }),

    USER_UPDATE: (state, { authenticator_types: authenticatorTypes }) => {
      return authenticatorTypes ? { authenticatorTypes } : state;
    },

    LOGOUT: () => EMPTY,
  },
});
