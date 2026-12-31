import type { LogoutReason } from '@core/events';
import { createRemoteAuth, type RemoteAuthState } from '@core/remoteAuth';
import { createRegistrationActions } from './authRegistration';
import type { ActionContext } from './context';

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

export const createAuthActions = ({ endpoints, rest, gateway, dispatcher }: ActionContext) => {
  const start = (token: string) => {
    dispatcher.dispatch('LOGIN', { token });
    gateway.connect(token);
  };

  const end = (reason: LogoutReason) => {
    gateway.disconnect();
    dispatcher.dispatch('LOGOUT', { reason });
  };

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
          const { encrypted_token: token } = await rest.post<{ encrypted_token: string }>(
            '/users/@me/remote-auth/login',
            { body: { ticket }, withoutToken: true },
          );

          return token;
        },
      });
    },

    /** Forgets the account, without telling Discord. */
    end,

    /** Resolves with a challenge when the account has two-factor authentication. See `getLoginIssue` for the errors. */
    login: async (credentials: Credentials): Promise<MfaChallenge | null> => {
      const response = await rest.post<LoginResponse>('/auth/login', {
        body: { undelete: false, ...credentials, login_source: null, gift_code_sku_id: null },
        withoutToken: true,
      });

      if (response.token) {
        start(response.token);

        return null;
      }

      return {
        ticket: response.ticket ?? '',
        loginInstanceId: response.login_instance_id,
        methods: MFA_METHODS.filter((method) => response[method]),
      };
    },

    verifyMfa: async (method: MfaMethod, code: string, { ticket, loginInstanceId }: MfaChallenge) => {
      const { token } = await rest.post<{ token: string }>(`/auth/mfa/${method}`, {
        body: { code, ticket, login_instance_id: loginInstanceId, login_source: null, gift_code_sku_id: null },
        withoutToken: true,
      });

      start(token);
    },

    /** Resolves with the phone number it was sent to, partly hidden. */
    sendMfaSms: async ({ ticket }: MfaChallenge) => {
      const { phone } = await rest.post<{ phone: string }>('/auth/mfa/sms/send', {
        body: { ticket },
        withoutToken: true,
      });

      return phone;
    },

    /** For logins from a new place. Discord sends the code when the login fails with `phone-verification`. */
    authorizeLocation: async (phone: string, code: string) => {
      const { token } = await rest.post<{ token: string }>('/phone-verifications/verify', {
        body: { phone, code },
        withoutToken: true,
      });

      await rest.post('/auth/authorize-ip', { body: { token }, withoutToken: true });
    },

    resendPhoneCode: (phone: string) => {
      return rest.post('/phone-verifications/resend', { body: { phone }, withoutToken: true });
    },

    /** Discord sends an email. */
    forgotPassword: async (email: string) => {
      const { method } = await rest.post<{ method: PasswordResetMethod }>('/auth/forgot', {
        body: { login: email },
        withoutToken: true,
      });

      return method;
    },

    logout: async () => {
      // The account is gone from this device either way.
      await rest.post('/auth/logout', { body: { provider: null, voip_provider: null } }).catch(() => undefined);

      end('user');
    },
  };
};
