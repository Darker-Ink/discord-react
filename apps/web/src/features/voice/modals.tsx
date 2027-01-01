import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { defineAlert, defineConfirm, defineModal } from '@/features/modals';

interface SwitchChannelProps {
  channel: Channel;
  onConfirm: () => void;
}

export const voiceModals = {
  switchChannel: defineConfirm(({ channel, onConfirm }: SwitchChannelProps) => ({
    title: intl.string(t.VOICE_CHANNEL_CHANGE_CONFIRMATION_HEADER),
    subtitle: intl.format(t.VOICE_CHANNEL_CHANGE_CONFIRMATION_BODY, { channel: channel.name ?? '' }),
    confirmText: intl.string(t.CONFIRM),
    variant: 'primary',
    setting: 'switchVoiceChannel',
    onConfirm,
  })),

  blockedPeople: defineModal(() =>
    import('./components/BlockedPeopleModal').then((module) => module.BlockedPeopleModal),
  ),

  cameraPreview: defineModal(() =>
    import('./components/CameraPreviewModal').then((module) => module.CameraPreviewModal),
  ),

  cameraUnavailable: defineAlert(() => ({
    title: intl.string(t.CAMERA_UNAVAILABLE),
    subtitle: intl.string(t.CAMERA_NO_DEVICE),
  })),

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
