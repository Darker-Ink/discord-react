import { defineConfirm } from '@/features/modals';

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
        Disabling hardware acceleration setting will degrade system performance.
        <br />
        <br />
        Are you sure you want to do this?
      </>
    ),
    confirmText: 'Change & Restart',
    onConfirm,
  }),
);

export const changeDebugLogging = defineConfirm(({ onConfirm }: ConfirmProps) => ({
  title: 'Change Debug Logging',
  subtitle: (
    <>
      Changing debug logging will quit and re-launch Discord.
      <br />
      Are you sure you want to do this?
    </>
  ),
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

/** Browsers only pass on keys while their tab has the focus. */
export const limitedPushToTalk = defineConfirm(({ onDownload }: { onDownload: () => unknown }) => ({
  title: 'Hey, just a quick heads up',
  subtitle:
    'Push to Talk (Limited) will only work when this browser tab has focus. Download the desktop application to get system-wide Push to Talk.',
  confirmText: 'Download',
  cancelText: 'Okay',
  variant: 'primary',
  onConfirm: onDownload,
}));

/** Confirming only changes direct messages from new servers. Cancelling changes the existing ones too. */
interface PrivacyDefaultProps {
  onNewServersOnly: () => unknown;
  onAllServers: () => unknown;
}

export const directMessagesDefault = defineConfirm(({ onNewServersOnly, onAllServers }: PrivacyDefaultProps) => ({
  title: 'Server Privacy',
  subtitle:
    "Do you want to also apply this change to all your existing servers? You can also disable direct messages on individual servers by visiting that server's settings page.",
  confirmText: 'No',
  cancelText: 'Yes',
  variant: 'primary',
  onConfirm: onNewServersOnly,
  onCancel: onAllServers,
}));

export const messageRequestsDefault = defineConfirm(({ onNewServersOnly, onAllServers }: PrivacyDefaultProps) => ({
  title: 'Message Requests',
  subtitle:
    "Do you want to also apply this change to all your existing servers? You can also disable messages requests on individual servers by visiting that server's settings page.",
  confirmText: 'No',
  cancelText: 'Yes',
  variant: 'primary',
  onConfirm: onNewServersOnly,
  onCancel: onAllServers,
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
