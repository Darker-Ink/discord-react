import { intl, t } from '@discord/i18n';
import { defineAlert, defineModal } from '@/features/modals';

export const sensitiveMediaModals = {
  whyMediaIsHidden: defineModal(() =>
    import('@/features/message-modals/components/WhyMediaIsHiddenModal').then((module) => module.WhyMediaIsHiddenModal),
  ),

  markAsNotSensitive: defineModal(() =>
    import('@/features/message-modals/components/MarkAsNotSensitiveModal').then(
      (module) => module.MarkAsNotSensitiveModal,
    ),
  ),

  tooLateToMarkAsNotSensitive: defineAlert(() => ({
    title: intl.string(t.SENDER_BLOCKED_MEDIA_EXPIRED_ERROR_HEADER),
    subtitle: intl.string(t.SENDER_BLOCKED_MEDIA_EXPIRED_ERROR_BODY),
    isButtonFocused: false,
  })),
};
