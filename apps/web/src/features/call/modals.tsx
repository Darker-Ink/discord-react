import { intl, t } from '@discord/i18n';
import { defineConfirm } from '@/features/modals';

interface HideProps {
  onConfirm: () => void;
}

/** Hiding something of the user's own is easy to take for turning it off. */
export const callModals = {
  hideOwnCamera: defineConfirm(({ onConfirm }: HideProps) => ({
    title: intl.string(t.HIDE_SELF_VIDEO_CONFIRMATION_HEADER),
    subtitle: intl.string(t.HIDE_SELF_VIDEO_CONFIRMATION_BODY),
    confirmText: intl.string(t.OKAY),
    variant: 'primary',
    setting: 'hideOwnCamera',
    onConfirm,
  })),

  hideOwnStream: defineConfirm(({ onConfirm }: HideProps) => ({
    title: intl.string(t.HIDE_SELF_STREAM_CONFIRMATION_HEADER),
    subtitle: intl.string(t.HIDE_SELF_STREAM_CONFIRMATION_BODY),
    confirmText: intl.string(t.OKAY),
    variant: 'primary',
    setting: 'hideOwnStream',
    onConfirm,
  })),
};
