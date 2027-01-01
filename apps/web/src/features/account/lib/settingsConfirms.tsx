import { intl, t } from '@discord-react/intl';
import { defineConfirm } from '@/features/modals';
import styles from './settingsConfirms.module.css';

/** What the setting does is up to whoever opens these. */
interface ConfirmProps {
  onConfirm: () => unknown;
}

export const changeHardwareAcceleration = defineConfirm(
  ({ isEnabled, onConfirm }: ConfirmProps & { isEnabled: boolean }) => ({
    title: 'Change Hardware Acceleration',
    subtitle: isEnabled ? (
      'Enabling hardware acceleration setting will improve system performance. Changing this setting will relaunch Discord.'
    ) : (
      <>
        <p className={styles.paragraph}>Disabling hardware acceleration setting will degrade system performance.</p>
        <p className={styles.paragraph}>Are you sure you want to do this?</p>
      </>
    ),
    confirmText: 'Change & Restart',
    onConfirm,
  }),
);

export const changeDebugLogging = defineConfirm(({ onConfirm }: ConfirmProps) => ({
  title: 'Change Debug Logging',
  subtitle: intl.string(t.SET_DEBUG_LOGGING_BODY),
  confirmText: 'Okay',
  onConfirm,
}));

/** For any setting that only works after a restart. */
export const restartRequired = defineConfirm(({ onConfirm }: ConfirmProps) => ({
  title: 'Restart Required',
  subtitle: 'A restart is required for this change to take effect. Would you like to restart Discord now?',
  confirmText: 'Okay',
  onConfirm,
}));

export const systemScreenPicker = defineConfirm(({ onConfirm }: ConfirmProps) => ({
  title: 'Restart Required',
  subtitle:
    'Changing the screen capture source to use the operating system menus will quit and re-launch Discord. Are you sure you want to do this?',
  confirmText: 'Okay',
  variant: 'primary',
  onConfirm,
}));

export const reconnectForPersistentCodes = defineConfirm(
  ({ isEnabled, onConfirm }: ConfirmProps & { isEnabled: boolean }) => ({
    title: isEnabled ? 'Reconnect to enable' : 'Reconnect to disable',
    subtitle: isEnabled
      ? 'In order for your verification code to become persistent, you will need to briefly disconnect from your current call.'
      : 'In order to stop using a persistent verification code, you will need to briefly disconnect from your current call.',
    confirmText: 'Reconnect',
    onConfirm,
  }),
);
