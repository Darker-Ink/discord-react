import { intl, t } from '@discord-react/intl';
import { defineConfirm } from '@/features/modals';

export const discardChanges = defineConfirm(({ onDiscard }: { onDiscard: () => void }) => ({
  title: 'Discard unsaved changes?',
  subtitle: 'You have unsaved changes, are you sure you want to discard them?',
  confirmText: 'Discard',
  cancelText: intl.string(t.DISCARD_CHANGES_CANCEL),
  onConfirm: onDiscard,
}));
