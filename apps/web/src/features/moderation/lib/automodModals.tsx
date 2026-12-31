import { defineConfirm, defineModal } from '@/features/modals';

interface RuleProps {
  ruleName: string;
  onConfirm: () => unknown;
}

export const automodModals = {
  editAutomodMessage: defineModal(() => {
    return import('@/features/moderation/components/AutomodMessageModal').then((module) => module.AutomodMessageModal);
  }),

  editAutomodAlert: defineModal(() => {
    return import('@/features/moderation/components/AutomodAlertModal').then((module) => module.AutomodAlertModal);
  }),

  editAutomodTimeout: defineModal(() => {
    return import('@/features/moderation/components/AutomodTimeoutModal').then((module) => module.AutomodTimeoutModal);
  }),

  discardAutomodChanges: defineConfirm(({ ruleName, onConfirm }: RuleProps) => ({
    title: 'Unsaved Changes',
    subtitle: `You have unsaved changes to the "${ruleName}" AutoMod rule. Are you sure you want to stop editing without saving?`,
    confirmText: 'Confirm',
    onConfirm,
  })),

  removeAutomodRule: defineConfirm(({ ruleName, onConfirm }: RuleProps) => ({
    title: 'Remove Rule',
    subtitle: `Are you sure you want to remove the "${ruleName}" AutoMod rule?`,
    confirmText: 'Confirm',
    onConfirm,
  })),

  removeMentionRaidRestrictions: defineConfirm(({ onConfirm }: Pick<RuleProps, 'onConfirm'>) => ({
    title: 'Remove Mention Raid Restrictions',
    subtitle:
      'Are you sure you want to remove all message restrictions that were placed on this server due to a suspected mention raid?',
    confirmText: 'Confirm',
    onConfirm,
  })),
};
