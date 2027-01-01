import { intl, t } from '@discord/i18n';
import { defineConfirm } from '@/features/modals';

export const discardChanges = defineConfirm(({ onDiscard }: { onDiscard: () => void }) => ({
  title: intl.string(t.DISCARD_CHANGES),
  subtitle: intl.string(t.DISCARD_CHANGES_DESCRIPTION),
  confirmText: intl.string(t.DISCARD_CHANGES_CONFIRM),
  cancelText: intl.string(t.DISCARD_CHANGES_CANCEL),
  onConfirm: onDiscard,
}));
