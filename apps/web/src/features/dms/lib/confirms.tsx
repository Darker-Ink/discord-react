import { defineConfirm } from '@/features/modals';

export const discardChanges = defineConfirm(({ onDiscard }: { onDiscard: () => void }) => ({
  title: 'Discard unsaved changes?',
  subtitle: 'You have unsaved changes, are you sure you want to discard them?',
  confirmText: 'Discard',
  onConfirm: onDiscard,
}));
