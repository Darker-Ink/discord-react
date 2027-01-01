import { intl, t } from '@discord/i18n';
import { defineConfirm } from '@/features/modals';

/** Asks first, because the app starts again after it. */
export const changeHardwareAcceleration = defineConfirm<{ isOn: boolean }>(({ isOn }) => ({
  title: intl.string(t.HARDWARE_ACCELERATION_CHANGE_TITLE),
  subtitle: intl.format(isOn ? t.HARDWARE_ACCELERATION_ENABLE_CONFIRM : t.HARDWARE_ACCELERATION_DISABLE_CONFIRM, {}),
  confirmText: intl.string(t.HARDWARE_ACCELERATION_CHANGE_CONFIRM),
  onConfirm: () => window.desktop?.system.changeSettings({ usesHardwareAcceleration: isOn }),
}));
