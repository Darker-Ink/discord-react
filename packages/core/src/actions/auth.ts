import type { LogoutReason } from '@core/events';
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

export interface Registration {
  email: string;
  username: string;
  password: string;

  /** The display name. */
  globalName: string | null;

  /** Like `1990-01-31`. */
  dateOfBirth: string;

  /** Agrees to the terms and the privacy policy. */
  consent: boolean;

  /** The code of an invite to join right away. */
  invite?: string;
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

const MFA_METHODS: MfaMethod[] = ['totp', 'sms', 'backup'];

export const createAuthActions = ({ rest, gateway, dispatcher }: ActionContext) => {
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

    /** Makes an account and logs in with it. */
    register: async ({ globalName, dateOfBirth, invite, ...registration }: Registration) => {
      const { token } = await rest.post<{ token: string }>('/auth/register', {
        body: {
          ...registration,
          global_name: globalName,
          date_of_birth: dateOfBirth,
          invite: invite ?? null,
          gift_code_sku_id: null,
        },
        withoutToken: true,
      });

      start(token);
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
