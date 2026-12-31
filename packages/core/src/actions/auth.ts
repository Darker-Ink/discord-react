import type { ActionContext } from './context';

export type MfaMethod = 'totp' | 'sms' | 'backup';

export interface MfaChallenge {
  ticket: string;
  loginInstanceId?: string;

  /** Security keys are left out. They only work on discord.com. */
  methods: MfaMethod[];
}

export interface Credentials {
  /** Email or phone number. */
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

const MFA_METHODS: MfaMethod[] = ['totp', 'sms', 'backup'];

export const createAuthActions = ({ rest, gateway, dispatcher }: ActionContext) => {
  const start = (token: string) => {
    dispatcher.dispatch('LOGIN', { token });
    gateway.connect(token);
  };

  const end = () => {
    gateway.disconnect();
    dispatcher.dispatch('LOGOUT');
  };

  return {
    /** Connects with a saved token. */
    start,

    /** Forgets the account, without telling Discord. */
    end,

    /** Resolves with a challenge when the account has two-factor authentication. */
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

    forgotPassword: (login: string) => {
      return rest.post('/auth/forgot', { body: { login }, withoutToken: true });
    },

    logout: async () => {
      // The account is gone from this device either way.
      await rest.post('/auth/logout', { body: { provider: null, voip_provider: null } }).catch(() => undefined);

      end();
    },
  };
};
