import { client } from '@/shared/lib/client';
import { request } from '@/shared/lib/request';
import type { BackupCode, MfaAnswer } from './mfa';

/** Gives the token that the request which asked for the check has to be sent again with. */
export const finishMfa = async (ticket: string, { type, data }: MfaAnswer) => {
  const { token } = await request<{ token: string }>('POST', '/mfa/finish', { body: { ticket, mfa_type: type, data } });

  return token;
};

/** Texts a code, and gives the phone number it went to with most of it hidden. */
export const sendMfaSms = async (ticket: string) => {
  const response = await request<{ phone: string }>('POST', '/auth/mfa/sms/send', { body: { ticket } });

  return response.phone;
};

export const enableTotp = async (code: string, secret: string) => {
  const response = await request<{ token: string; backup_codes: BackupCode[] }>('POST', '/users/@me/mfa/totp/enable', {
    body: { code, secret },
  });

  client.auth.replaceToken(response.token);

  return response.backup_codes;
};

export const disableTotp = async () => {
  const { token } = await request<{ token: string }>('POST', '/users/@me/mfa/totp/disable');

  client.auth.replaceToken(token);
};

export const enableMfaSms = () => request('POST', '/users/@me/mfa/sms/enable');

export const disableMfaSms = (password: string) => {
  return request('POST', '/users/@me/mfa/sms/disable', { body: { password } });
};

/** Lets the emailed key show the codes, or replace them with new ones. */
export interface BackupCodeNonces {
  nonce: string;
  regenerate_nonce: string;
}

/** Emails a key that's needed to see the backup codes. */
export const sendBackupCodesKey = (password: string) => {
  return request<BackupCodeNonces>('POST', '/auth/verify/view-backup-codes-challenge', { body: { password } });
};

export const getBackupCodes = async (key: string, nonce: string, regenerate = false) => {
  const response = await request<{ backup_codes: BackupCode[] }>('POST', '/users/@me/mfa/codes-verification', {
    body: { key, nonce, regenerate },
  });

  return response.backup_codes;
};
