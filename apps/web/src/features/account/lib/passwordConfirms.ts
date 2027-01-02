import { defineAlert, defineModal, type ModalOpener } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { APIError, ErrorCode, getErrorMessage, type BackupCode } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { BackupCodesProof } from './backupCodesStore';

export const confirmPassword = defineModal(() =>
  import('@/features/account/components/password/ConfirmPasswordModal').then((module) => module.ConfirmPasswordModal),
);

const backupCodesKey = defineModal(() =>
  import('@/features/account/components/security/BackupCodesKeyModal').then((module) => module.BackupCodesKeyModal),
);

type PasswordContent = Parameters<typeof confirmPassword.open>[0];

/** Something that needs the password. What it says and does comes from the props it's opened with. */
const definePasswordConfirm = <Props extends object = object>(
  getContent: (props: Props) => PasswordContent,
): ModalOpener<Props> => ({
  open: (...[props, options]) => confirmPassword.open(getContent((props ?? {}) as Props), options),
});

const leaveFailed = defineAlert(({ reason }: { reason?: string }) => ({
  isButtonFocused: false,
  title: intl.string(t.DELETE_ACCOUNT_ERROR),
  subtitle: reason,
}));

/** Only a wrong password can be corrected right there. Anything else closes the question. */
const leaveWith = (leave: (password: string) => Promise<void>) => async (password: string) => {
  try {
    await leave(password);
  } catch (error) {
    if (!(error instanceof APIError) || error.code === ErrorCode.InvalidPassword) {
      throw error;
    }

    void leaveFailed.open({ reason: getErrorMessage(error) ?? undefined });
  }
};

export const disableAccountConfirm = definePasswordConfirm(() => ({
  title: intl.string(t.DISABLE_ACCOUNT_TITLE),
  warning: intl.string(t.DISABLE_ACCOUNT_BODY),
  submitText: intl.string(t.DISABLE_ACCOUNT),
  submitVariant: 'critical-primary',
  onSubmit: leaveWith(client.account.disable),
}));

export const deleteAccountConfirm = definePasswordConfirm(() => ({
  title: intl.string(t.DELETE_ACCOUNT_TITLE),
  warning: intl.string(t.DELETE_ACCOUNT_BODY),
  submitText: intl.string(t.DELETE_ACCOUNT),
  submitVariant: 'critical-primary',
  onSubmit: leaveWith(client.account.delete),
}));

export const removePhoneConfirm = definePasswordConfirm(({ hasMfaSms = false }: { hasMfaSms?: boolean }) => ({
  title: intl.string(t.USER_SETTINGS_ACCOUNT_REMOVE_PHONE_NUMBER_TITLE),
  warning: hasMfaSms ? intl.string(t.USER_SETTINGS_ACCOUNT_REMOVE_PHONE_SMS_BACKUP_WARNING) : undefined,
  submitText: intl.string(t.REMOVE),
  submitVariant: 'critical-primary',
  onSubmit: client.account.removePhone,
}));

export const removeMfaSmsConfirm = definePasswordConfirm(() => ({
  title: intl.string(t.MFA_SMS_REMOVE),
  warning: intl.string(t._MFA_SMS_CONFIRM_REMOVE_BODY),
  onSubmit: client.account.disableMfaSms,
}));

interface ViewBackupCodesProps {
  onCodes: (codes: BackupCode[], proof: BackupCodesProof) => void;
}

/** Asks for the password, then for a key that's emailed. */
export const viewBackupCodes = definePasswordConfirm(({ onCodes }: ViewBackupCodesProps) => ({
  title: intl.string(t.TWO_FA_VIEW_BACKUP_CODES_ENTER_PASSWORD),
  submitText: intl.string(t.TWO_FA_BACKUP_CODES_NEXT_ACTION),

  onSubmit: async (password) => {
    const nonces = await client.account.sendBackupCodesKey(password);

    await backupCodesKey.open({ password, nonces, onCodes });
  },
}));
