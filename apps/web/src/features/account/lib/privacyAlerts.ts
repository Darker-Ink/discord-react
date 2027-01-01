import { intl, t } from '@discord/i18n';
import { defineAlert, defineConfirm } from '@/features/modals';

export const dataRequestReceived = defineAlert(() => ({
  size: 'sm',
  title: intl.string(t.DATA_PRIVACY_CONTROLS_REQUEST_DATA_SUCCESS_TITLE),
  subtitle: intl.string(t.DATA_PRIVACY_CONTROLS_REQUEST_DATA_MODAL_SUCCESS),
}));

export const dataRequestFailed = defineAlert(({ message }: { message?: string }) => ({
  size: 'sm',
  title: intl.string(t.DATA_PRIVACY_CONTROLS_REQUEST_DATA_FAILURE_TITLE),
  subtitle: message ?? intl.string(t.DATA_PRIVACY_CONTROLS_REQUEST_DATA_FAILURE_BODY),
}));

interface ClearProps {
  onConfirm: () => unknown;
}

/** A device whose code was compared in a call. */
export const clearDevice = defineConfirm(({ onConfirm }: ClearProps) => ({
  title: intl.string(t.E2EE_CLEAR_VERIFICATION_CONFIRM_TITLE),
  subtitle: intl.string(t.E2EE_CLEAR_VERIFICATION_CONFIRM_SUBTITLE),
  confirmText: intl.string(t.CONFIRM),
  onConfirm,
}));

/** All devices of someone. */
export const clearUser = defineConfirm(({ name, onConfirm }: ClearProps & { name: string }) => ({
  title: intl.formatToPlainString(t.E2EE_CLEAR_USER_VERIFICATION_CONFIRM_TITLE, { username: name }),
  subtitle: intl.string(t.E2EE_CLEAR_USER_VERIFICATION_CONFIRM_SUBTITLE),
  confirmText: intl.string(t.CONFIRM),
  onConfirm,
}));
