import type { ActionContext } from '@core/actions/context';
import { createSession } from '@core/actions/session';
import { Routes } from '@core/constants';
import type { MfaPromptType } from '@core/rest';

/** The answer to a prompt of `onMfa`. */
export interface MfaAnswer {
  type: MfaPromptType;

  /** The code, the password or what the security key gave (JSON). */
  data: string;
}

export interface BackupCode {
  code: string;
  consumed: boolean;
}

/** Each lets the mailed key do one thing with the backup codes. */
export interface BackupCodeNonces {
  nonce: string;
  regenerate_nonce: string;
}

export interface SecurityKey {
  id: string;
  name: string;

  /** When it was used last. */
  last_used?: string | null;
}

export interface SecurityKeySetup {
  ticket: string;

  /** What the new key has to sign (JSON). */
  challenge: string;
}

interface WithBackupCodes {
  backup_codes: BackupCode[];
}

/** Setting up two-factor authentication. Most of it makes Discord ask for a check first, see `onMfa`. */
export const createMfaActions = (context: ActionContext) => {
  const { rest } = context;
  const session = createSession(context);

  return {
    /** Resolves with the token that `onMfa` has to give. */
    finishMfa: async (ticket: string, { type, data }: MfaAnswer) => {
      const { token } = await rest.post<{ token: string }>(Routes.auth.finishMfa, {
        body: { ticket, mfa_type: type, data },
        retries: 2,
        failWhenRateLimited: true,
      });

      return token;
    },

    /** The secret is made here, and the code comes from the authenticator app that has it. */
    enableTotp: async (secret: string, code: string) => {
      const response = await rest.post<WithBackupCodes & { token: string }>(Routes.me.enableTotp, {
        body: { code, secret },
      });

      session.replaceToken(response.token);

      return response.backup_codes;
    },

    disableTotp: async () => {
      const { token } = await rest.post<{ token: string }>(Routes.me.disableTotp);

      session.replaceToken(token);
    },

    enableMfaSms: () => rest.post(Routes.me.enableMfaSms),
    disableMfaSms: (password: string) => rest.post(Routes.me.disableMfaSms, { body: { password } }),

    /** Mails a key that's needed to see or replace the backup codes. */
    sendBackupCodesKey: (password: string) => {
      return rest.post<BackupCodeNonces>(Routes.auth.backupCodesChallenge, { body: { password } });
    },

    /** Use the nonce that fits: to `regenerate` or only to look. */
    getBackupCodes: async (key: string, nonce: string, regenerate = false) => {
      const response = await rest.post<WithBackupCodes>(Routes.me.backupCodes, { body: { key, nonce, regenerate } });

      return response.backup_codes;
    },

    getSecurityKeys: () => rest.get<SecurityKey[]>(Routes.me.securityKeys),
    startSecurityKeySetup: () => rest.post<SecurityKeySetup>(Routes.me.securityKeys, { body: {} }),

    /** `credential` is the answer of the key to the challenge (JSON). */
    addSecurityKey: async (name: string, ticket: string, credential: string) => {
      const response = await rest.post<WithBackupCodes & SecurityKey>(Routes.me.securityKeys, {
        body: { name, ticket, credential },
      });

      return response.backup_codes;
    },

    renameSecurityKey: (keyId: string, name: string) => {
      return rest.patch<SecurityKey>(Routes.me.securityKey(keyId), { body: { name } });
    },

    removeSecurityKey: (keyId: string) => rest.delete(Routes.me.securityKey(keyId)),
  };
};
