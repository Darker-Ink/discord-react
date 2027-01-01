import { Routes } from '@core/constants';
import { createRemoteAuth, type RemoteAuthState } from '@core/remoteAuth';
import { APIError, type MfaPrompt } from '@core/rest';
import type { User } from '@core/types';
import type { MfaAnswer } from './account/mfa';
import { createRegistrationActions } from './authRegistration';
import type { ActionContext } from './context';
import { createSession } from './session';

/** The second step of a login. */
export interface MfaChallenge extends MfaPrompt {
  loginInstanceId?: string;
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

  /** What a security key has to sign, as JSON. */
  webauthn?: string | null;

  totp?: boolean;
  sms?: boolean;
  backup?: boolean;
}

/** In the order that people can pick from. */
const CODE_METHODS = ['totp', 'backup', 'sms'] as const;

const toChallenge = ({
  ticket = '',
  login_instance_id: loginInstanceId,
  ...response
}: LoginResponse): MfaChallenge => ({
  ticket,
  loginInstanceId,

  methods: [
    ...(response.webauthn ? [{ type: 'webauthn' as const, challenge: response.webauthn }] : []),
    ...CODE_METHODS.filter((type) => response[type]).map((type) => ({ type })),
  ],
});

/** What a token can be made of. Anything else can't be sent, or would only fail. */
const TOKEN = /^[\w.-]+$/;

/** Only phones have something to send here. */
const LOGOUT_BODY = { provider: null, voip_provider: null };

export const createAuthActions = (context: ActionContext) => {
  const { endpoints, rest } = context;
  const { start, end, replaceToken } = createSession(context);

  return {
    /** Connects with a saved token. */
    start,

    /** Whether Discord knows the token. Throws when it couldn't be asked. Call `start` after it to log in. */
    checkToken: async (token: string) => {
      if (!TOKEN.test(token)) {
        return false;
      }

      try {
        await rest.get<User>(Routes.me.root, { headers: { Authorization: token }, withoutToken: true });

        return true;
      } catch (error) {
        if (error instanceof APIError && error.status === 401) {
          return false;
        }

        throw error;
      }
    },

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
            withoutToken: true,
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
        withoutToken: true,
        retries: 2,
      });

      if (response.token) {
        start(response.token);

        return null;
      }

      return toChallenge(response);
    },

    verifyMfa: async ({ type, data: code }: MfaAnswer, { ticket, loginInstanceId }: MfaChallenge) => {
      const { token } = await rest.post<{ token: string }>(Routes.auth.verifyMfa(type), {
        body: { code, ticket, login_instance_id: loginInstanceId, login_source: null, gift_code_sku_id: null },
        withoutToken: true,
        retries: 2,
      });

      start(token);
    },

    /** `getPasskey` gets a challenge for the browser, and returns the browser's answer. Both are JSON. */
    loginWithPasskey: async (getPasskey: (challenge: string) => Promise<string>) => {
      const { challenge, ticket } = await rest.post<{ challenge: string; ticket: string }>(
        Routes.auth.startPasskeyLogin,
        { withoutToken: true },
      );

      const { token } = await rest.post<{ token: string }>(Routes.auth.finishPasskeyLogin, {
        body: { credential: await getPasskey(challenge), ticket },
        withoutToken: true,
        retries: 1,
      });

      start(token);
    },

    /** Resolves with the phone number it was sent to, partly hidden. */
    sendMfaSms: async (ticket: string) => {
      const { phone } = await rest.post<{ phone: string }>(Routes.auth.sendMfaSms, {
        body: { ticket },
        withoutToken: true,
      });

      return phone;
    },

    /** Resolves with a token that stands for the phone number, for `authorizeLocation` or `resetPassword`. */
    verifyPhone: async (phone: string, code: string) => {
      const { token } = await rest.post<{ token: string }>(Routes.auth.verifyPhone, {
        body: { phone, code },
      });

      return token;
    },

    /** Lets the account log in from here. The token is from the email or a phone code. */
    authorizeLocation: (token: string) => {
      return rest.post(Routes.auth.authorizeLocation, { body: { token }, withoutToken: true });
    },

    resendPhoneCode: (phone: string) => {
      return rest.post(Routes.auth.resendPhoneCode, { body: { phone } });
    },

    /** Discord sends an email. */
    forgotPassword: async (email: string) => {
      const { method } = await rest.post<{ method: PasswordResetMethod }>(Routes.auth.forgotPassword, {
        body: { login: email },
        withoutToken: true,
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
      mfa?: { challenge: MfaChallenge; answer: MfaAnswer },
    ): Promise<MfaChallenge | 'login' | null> => {
      const response = await rest.post<LoginResponse | undefined>(Routes.auth.resetPassword, {
        body: {
          token,
          password,
          source: '/reset',
          ...(mfa && { method: mfa.answer.type, code: mfa.answer.data, ticket: mfa.challenge.ticket }),
        },
        withoutToken: true,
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
        withoutToken: true,
      });

      start(token);
    },

    /** For an account that isn't open. It's gone from this device either way, so this doesn't fail. */
    logoutToken: async (token: string) => {
      await rest
        .post(Routes.auth.logout, { body: LOGOUT_BODY, headers: { Authorization: token }, withoutToken: true })
        .catch(() => undefined);
    },

    logout: async () => {
      // The account is gone from this device either way.
      await rest.post(Routes.auth.logout, { body: LOGOUT_BODY }).catch(() => undefined);

      end('user');
    },
  };
};
