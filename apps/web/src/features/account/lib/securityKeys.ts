import { request } from '@/shared/lib/request';
import type { BackupCode } from './mfa';

const PATH = '/users/@me/mfa/webauthn/credentials';

export interface SecurityKey {
  id: string;
  name: string;
}

export interface SecurityKeySetup {
  ticket: string;

  /** What the new key has to sign (JSON). */
  challenge: string;
}

export const startSecurityKeySetup = () => request<SecurityKeySetup>('POST', PATH, { body: {} });

export const addSecurityKey = async (name: string, ticket: string, credential: string) => {
  const { backup_codes: backupCodes } = await request<{ backup_codes: BackupCode[] }>('POST', PATH, {
    body: { name, ticket, credential },
  });

  return backupCodes;
};

export const renameSecurityKey = (id: string, name: string) => request('PATCH', `${PATH}/${id}`, { body: { name } });

export const removeSecurityKey = (id: string) => request('DELETE', `${PATH}/${id}`);
