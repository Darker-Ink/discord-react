import { defineModal, type ModalOpener } from '@/features/modals';
import { deleteAccount, disableAccount } from './actions';
import type { BackupCode } from './mfa';
import { disableMfaSms, sendBackupCodesKey } from './mfaActions';
import { removePhone } from './phoneActions';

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

export const disableAccountConfirm = definePasswordConfirm(() => ({
  title: 'Disable account',
  warning:
    'Are you sure that you want to disable your account? This will immediately log you out and make your account inaccessible to anyone.',
  submitText: 'Disable Account',
  submitVariant: 'critical-primary',
  onSubmit: disableAccount,
}));

export const deleteAccountConfirm = definePasswordConfirm(() => ({
  title: 'Delete account',
  warning:
    'Are you sure that you want to delete your account? This will immediately log you out of your account and you will not be able to log in again.',
  submitText: 'Delete Account',
  submitVariant: 'critical-primary',
  onSubmit: deleteAccount,
}));

export const removePhoneConfirm = definePasswordConfirm(({ hasMfaSms = false }: { hasMfaSms?: boolean }) => ({
  title: 'Remove phone number',
  warning: hasMfaSms ? 'Removing your phone number will disable SMS backup for two-factor authentication.' : undefined,
  submitText: 'Remove',
  submitVariant: 'critical-primary',
  onSubmit: removePhone,
}));

export const removeMfaSmsConfirm = definePasswordConfirm(() => ({
  title: 'Remove SMS Authentication',
  warning:
    'This removes the ability to log in with an authentication code through SMS. Are you sure you want to remove this?',
  onSubmit: disableMfaSms,
}));

/** Asks for the password, then for a key that's emailed. */
export const viewBackupCodes = definePasswordConfirm(({ onCodes }: { onCodes: (codes: BackupCode[]) => void }) => ({
  title: 'Enter Your Password',
  submitText: 'Next',

  onSubmit: async (password) => {
    const { nonce } = await sendBackupCodesKey(password);

    await backupCodesKey.open({ password, nonce, onCodes });
  },
}));
