import { defineModal } from '@/features/modals';

export const scheduleModals = {
  scheduleMessage: defineModal(() =>
    import('@/features/message-modals/components/ScheduleMessageModal').then((module) => module.ScheduleMessageModal),
  ),

  editScheduledMessage: defineModal(() =>
    import('@/features/message-modals/components/EditScheduledMessageModal').then(
      (module) => module.EditScheduledMessageModal,
    ),
  ),

  customReminder: defineModal(() =>
    import('@/features/message-modals/components/CustomReminderModal').then((module) => module.CustomReminderModal),
  ),

  timestamp: defineModal(() =>
    import('@/features/message-modals/components/TimestampModal').then((module) => module.TimestampModal),
  ),
};
