import { intl, t } from '@discord/i18n';
import { defineConfirm } from '@/features/modals';

/** What the setting does is up to whoever opens these. */
interface ConfirmProps {
  onConfirm: () => unknown;
}

export const changeHardwareAcceleration = defineConfirm(
  ({ isEnabled, onConfirm }: ConfirmProps & { isEnabled: boolean }) => ({
    title: intl.string(t.SWITCH_HARDWARE_ACCELERATION),
    subtitle: isEnabled
      ? intl.format(t.ENABLE_HARDWARE_ACCELERATION_BODY, {})
      : intl.format(t.SWITCH_HARDWARE_ACCELERATION_BODY, {}),
    confirmText: intl.string(t.SWITCH_HARDWARE_ACCELERATION_CONFIRM),
    onConfirm,
  }),
);

export const changeDebugLogging = defineConfirm(({ onConfirm }: ConfirmProps) => ({
  title: intl.string(t.SET_DEBUG_LOGGING),
  subtitle: intl.string(t.SET_DEBUG_LOGGING_BODY),
  confirmText: intl.string(t.OKAY),
  onConfirm,
}));

/** For any setting that only works after a restart. */
export const restartRequired = defineConfirm(({ onConfirm }: ConfirmProps) => ({
  title: intl.string(t.USER_SETTINGS_VOICE_SYSTEM_PICKER_RESTART_REQUIRED_HEADER),
  subtitle: intl.string(t.USER_SETTINGS_OPENH264_RESTART_REQUIRED_BODY),
  confirmText: intl.string(t.OKAY),
  onConfirm,
}));

export const systemScreenPicker = defineConfirm(({ onConfirm }: ConfirmProps) => ({
  title: intl.string(t.USER_SETTINGS_VOICE_SYSTEM_PICKER_RESTART_REQUIRED_HEADER),
  subtitle: intl.string(t.USER_SETTINGS_VOICE_SYSTEM_PICKER_RESTART_REQUIRED_BODY),
  confirmText: intl.string(t.OKAY),
  variant: 'primary',
  onConfirm,
}));

export const reconnectForPersistentCodes = defineConfirm(
  ({ isEnabled, onConfirm }: ConfirmProps & { isEnabled: boolean }) => ({
    title: intl.string(
      isEnabled
        ? t.E2EE_ENABLE_PERSISTENT_KEYS_RECONNECT_CONFIRM_TITLE
        : t.E2EE_DISABLE_PERSISTENT_KEYS_RECONNECT_CONFIRM_TITLE,
    ),

    subtitle: intl.string(
      isEnabled
        ? t.E2EE_ENABLE_PERSISTENT_KEYS_RECONNECT_CONFIRM_SUBTITLE
        : t.E2EE_DISABLE_PERSISTENT_KEYS_RECONNECT_CONFIRM_SUBTITLE,
    ),

    confirmText: intl.string(t.E2EE_PERSISTENT_KEYS_RECONNECT_CONFIRM),
    onConfirm,
  }),
);
