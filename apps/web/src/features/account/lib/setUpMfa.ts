import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { accountModals } from '@/features/account/modals';
import { client } from '@/shared/lib/client';
import { showBackupCodes } from './backupCodesStore';
import { MfaCancelledError } from './mfa';
import type { AccountUser } from './types';

/** Adds a security key or passkey, then offers the new backup codes. */
export const setUpSecurityKey = async (user: AccountUser) => {
  try {
    const setup = await client.account.startSecurityKeySetup();

    await accountModals.addSecurityKey.open({
      setup,

      onAdded: (codes) => {
        showBackupCodes(codes);
        void accountModals.saveBackupCodes.open({ user, codes, method: 'securityKey' });
      },
    });
  } catch (error) {
    if (!(error instanceof MfaCancelledError)) {
      showToast({ text: intl.string(t.MFA_V2_WEBAUTHN_GENERIC_ERROR), variant: 'critical' });
    }
  }
};

/** Adds an authenticator app, then offers the backup codes. */
export const setUpTotp = (user: AccountUser, hasPasskey: boolean) => {
  return accountModals.enableTotp.open({
    user,

    onEnabled: (codes) => {
      showBackupCodes(codes);

      void accountModals.saveBackupCodes.open({
        user,
        codes,
        method: 'totp',
        onAddPasskey: hasPasskey ? undefined : () => void setUpSecurityKey(user),
      });
    },
  });
};
