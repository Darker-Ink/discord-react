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
    title: 'Unable to Mark as Not Sensitive',
    subtitle:
      "We don't store blocked media permanently. Since this media was uploaded a while ago, the option to mark it as not sensitive has expired.",
  })),
};
