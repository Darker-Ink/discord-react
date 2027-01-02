import { HelpArticle, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { downloadApps } from '@/features/account/lib/toolModals';
import { defineAlert, defineConfirm, defineModal } from '@/features/modals';
import { helpArticle } from '@/shared/lib/helpArticle';

interface SwitchChannelProps {
  channel: Channel;
  onConfirm: () => void;
}

/** What Discord calls this problem, for its support. */
const STREAM_FULL_CODE = 2010;

const openDownloads = () => void downloadApps.open();

const openDeviceHelp = () => {
  const isFirefox = navigator.userAgent.includes('Firefox/');

  window.open(helpArticle(isFirefox ? HelpArticle.MicrophoneInFirefox : HelpArticle.MicrophoneInChrome), '_blank');
};

export const voiceModals = {
  switchChannel: defineConfirm(({ channel, onConfirm }: SwitchChannelProps) => ({
    title: intl.string(t.VOICE_CHANNEL_CHANGE_CONFIRMATION_HEADER),
    subtitle: intl.format(t.VOICE_CHANNEL_CHANGE_CONFIRMATION_BODY, { channel: channel.name ?? '' }),
    confirmText: intl.string(t.CONFIRM),
    variant: 'primary',
    setting: 'switchVoiceChannel',
    autoFocusConfirm: false,
    onConfirm,
  })),

  blockedPeople: defineModal(() =>
    import('./components/BlockedPeopleModal').then((module) => module.BlockedPeopleModal),
  ),

  verifyMember: defineModal(() => import('./components/VerifyMemberModal').then((module) => module.VerifyMemberModal)),

  keyConflict: defineAlert(({ username }: { username: string }) => ({
    title: intl.string(t.E2EE_INCONSISTENT_KEY_MISMATCH_TITLE),
    subtitle: intl.format(t.E2EE_INCONSISTENT_KEY_MISMATCH_SUBTITLE, { username }),
  })),

  cameraPreview: defineModal(() =>
    import('./components/CameraPreviewModal').then((module) => module.CameraPreviewModal),
  ),

  cameraUnavailable: defineAlert(() => ({
    title: intl.string(t.CAMERA_UNAVAILABLE),
    subtitle: intl.string(t.CAMERA_NO_DEVICE),
  })),

  microphoneDenied: defineAlert(() => ({
    title: intl.string(t.NO_MICROPHONE_TITLE),
    subtitle: intl.string(t.NO_MICROPHONE_BODY),
    buttonText: intl.string(t.HELP_DESK),
    onConfirm: openDeviceHelp,
  })),

  /** Discord has the same help for it as for the microphone. */
  cameraDenied: defineAlert(() => ({
    title: intl.string(t.NO_CAMERA_TITLE),
    subtitle: intl.string(t.NO_CAMERA_BODY),
    buttonText: intl.string(t.HELP_DESK),
    onConfirm: openDeviceHelp,
  })),

  voiceUnsupported: defineConfirm(() => ({
    title: intl.string(t.UNSUPPORTED_BROWSER),
    subtitle: intl.string(t.UNSUPPORTED_BROWSER_DETAILS),
    confirmText: intl.string(t.DOWNLOAD_APP),
    variant: 'primary',
    onConfirm: openDownloads,
  })),

  streamFull: defineAlert(() => ({
    title: intl.string(t.STREAM_FULL_MODAL_HEADER),
    subtitle: intl.string(t.STREAM_FULL_MODAL_BODY),

    children: (
      <Text variant="body-md/medium" color="text-muted" selectable>
        {intl.formatToPlainString(t.AV_ERROR_CODE, { errorCode: STREAM_FULL_CODE })}
      </Text>
    ),
  })),

  streamPrivacyCode: defineModal(() =>
    import('./components/StreamPrivacyCodeModal').then((module) => module.StreamPrivacyCodeModal),
  ),

  newDevice: defineModal(() => import('./components/NewDeviceModal').then((module) => module.NewDeviceModal), {
    modalKey: 'new-device',
  }),

  suppressed: defineAlert(() => ({
    title: intl.string(t.SUPPRESSED),
    subtitle: intl.string(t.SUPPRESSED_PERMISSION_BODY),
  })),

  serverMuted: defineAlert(() => ({
    title: intl.string(t.SERVER_MUTED_DIALOG_TITLE),
    subtitle: intl.string(t.SERVER_MUTED_DIALOG_BODY),
  })),

  serverDeafened: defineAlert(() => ({
    title: intl.string(t.SERVER_DEAFENED_DIALOG_TITLE),
    subtitle: intl.string(t.SERVER_DEAFENED_DIALOG_BODY),
  })),
};
