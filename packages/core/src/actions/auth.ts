import { Routes } from '@core/constants';
import { createRemoteAuth, type RemoteAuthState } from '@core/remoteAuth';
import { createRegistrationActions } from './authRegistration';
import type { ActionContext } from './context';
import { createSession } from './session';

export type MfaMethod = 'totp' | 'sms' | 'backup';

export interface MfaChallenge {
  ticket: string;
  loginInstanceId?: string;

  /** Security keys are left out. They only work on discord.com. */
  methods: MfaMethod[];
}

/** With `one_time_login`, the email also has a link that logs in without a new password. */
export type PasswordResetMethod = 'password_reset' | 'one_time_login';

export interface Credentials {
  /** Email or phone number. Phone numbers are like `+15551234567`. */
  login: string;

  password: string;

  /** Brings back an account that was disabled or is about to be deleted. */
  undelete?: boolean;
}

interface LoginResponse {
  token?: string;
  mfa?: boolean;
  ticket?: string;
  login_instance_id?: string;
  totp?: boolean;
  sms?: boolean;
  backup?: boolean;
}

const MFA_METHODS: MfaMethod[] = ['totp', 'backup', 'sms'];

/** Someone waits for the answer, and there's no account yet. */
const FORM_REQUEST = { withoutToken: true, throwsRateLimits: true };

const toChallenge = (response: LoginResponse): MfaChallenge => ({
  ticket: response.ticket ?? '',
  loginInstanceId: response.login_instance_id,
  methods: MFA_METHODS.filter((method) => response[method]),
});

export const createAuthActions = (context: ActionContext) => {
  const { endpoints, rest } = context;
  const { start, end, replaceToken } = createSession(context);

  return {
    /** Connects with a saved token. */
    start,

    ...createRegistrationActions(rest, start),

    /** Logs in with a QR code that's scanned by the mobile app. Close it when the code isn't on the screen anymore. */
    connectRemoteAuth: (onChange: (state: RemoteAuthState) => void) => {
      return createRemoteAuth({
        endpoint: endpoints.remoteAuth,
        onChange,
        onToken: start,

        exchangeTicket: async (ticket) => {
          const { encrypted_token: token } = await rest.post<{ encrypted_token: string }>(Routes.auth.remoteAuthLogin, {
            body: { ticket },
            ...FORM_REQUEST,
          });

          return token;
        },
      });
    },

    replaceToken,

    /** Forgets the account, without telling Discord. */
    end,

    /** Resolves with a challenge when the account has two-factor authentication. See `getLoginIssue` for the errors. */
    login: async (credentials: Credentials): Promise<MfaChallenge | null> => {
      const response = await rest.post<LoginResponse>(Routes.auth.login, {
        body: { undelete: false, ...credentials, login_source: null, gift_code_sku_id: null },
        ...FORM_REQUEST,
        retries: 2,
      });

      if (response.token) {
        start(response.token);

        return null;
      }

      return toChallenge(response);
    },

    verifyMfa: async (method: MfaMethod, code: string, { ticket, loginInstanceId }: MfaChallenge) => {
      const { token } = await rest.post<{ token: string }>(Routes.auth.verifyMfa(method), {
        body: { code, ticket, login_instance_id: loginInstanceId, login_source: null, gift_code_sku_id: null },
        ...FORM_REQUEST,
        retries: 2,
      });

      start(token);
    },

    /** `getPasskey` gets a challenge for the browser, and returns the browser's answer. Both are JSON. */
    loginWithPasskey: async (getPasskey: (challenge: string) => Promise<string>) => {
      const { challenge, ticket } = await rest.post<{ challenge: string; ticket: string }>(
        Routes.auth.startPasskeyLogin,
        FORM_REQUEST,
      );

      const { token } = await rest.post<{ token: string }>(Routes.auth.finishPasskeyLogin, {
        body: { credential: await getPasskey(challenge), ticket },
        ...FORM_REQUEST,
        retries: 1,
      });

      start(token);
    },

    /** Resolves with the phone number it was sent to, partly hidden. */
    sendMfaSms: async (ticket: string) => {
      const { phone } = await rest.post<{ phone: string }>(Routes.auth.sendMfaSms, {
        body: { ticket },
        ...FORM_REQUEST,
      });

      return phone;
    },

    /** Resolves with a token that stands for the phone number, for `authorizeLocation` or `resetPassword`. */
    verifyPhone: async (phone: string, code: string) => {
      const { token } = await rest.post<{ token: string }>(Routes.auth.verifyPhone, {
        body: { phone, code },
        throwsRateLimits: true,
      });

      return token;
    },

    /** Lets the account log in from here. The token is from the email or a phone code. */
    authorizeLocation: (token: string) => {
      return rest.post(Routes.auth.authorizeLocation, { body: { token }, ...FORM_REQUEST });
    },

    resendPhoneCode: (phone: string) => {
      return rest.post(Routes.auth.resendPhoneCode, { body: { phone }, throwsRateLimits: true });
    },

    /** Discord sends an email. */
    forgotPassword: async (email: string) => {
      const { method } = await rest.post<{ method: PasswordResetMethod }>(Routes.auth.forgotPassword, {
        body: { login: email },
        ...FORM_REQUEST,
      });

      return method;
    },

    /**
     * The token is from the email. Accounts with two-factor authentication need a second try with a code. Resolves with
     * what's left to do: answer the challenge, log in with the new password, or nothing when it logged in already.
     */
    resetPassword: async (
      token: string,
      password: string,
      mfa?: { challenge: MfaChallenge; method: MfaMethod; code: string },
    ): Promise<MfaChallenge | 'login' | null> => {
      const response = await rest.post<LoginResponse | undefined>(Routes.auth.resetPassword, {
        body: {
          token,
          password,
          source: '/reset',
          ...(mfa && { method: mfa.method, code: mfa.code, ticket: mfa.challenge.ticket }),
        },
        ...FORM_REQUEST,
      });

      if (response?.mfa) {
        return toChallenge(response);
      }

      if (!response?.token) {
        return 'login';
      }

      start(response.token);

      return null;
    },

    /** The token is from the email. Logs in too. */
    verifyEmail: async (emailToken: string) => {
      const { token } = await rest.post<{ token: string }>(Routes.auth.verifyEmail, {
        body: { token: emailToken },
        ...FORM_REQUEST,
      });

      start(token);
    },

    logout: async () => {
      // The account is gone from this device either way.
      await rest.post(Routes.auth.logout, { body: { provider: null, voip_provider: null } }).catch(() => undefined);

      end('user');
    },
  };
};
