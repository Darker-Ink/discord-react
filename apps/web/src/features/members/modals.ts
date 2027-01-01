import { intl, t } from '@discord/i18n';
import { defineConfirm } from '@/features/modals';

export const memberModals = {
  showNew: defineConfirm(({ onConfirm }: { onConfirm: () => void }) => ({
    title: intl.string(t.MEMBERS_TABLE_NEW_MEMBER_TIMESTAMP_REFRESH_MODAL_TITLE),
    subtitle: intl.string(t.MEMBERS_TABLE_NEW_MEMBER_TIMESTAMP_REFRESH_MODAL_DESCRIPTION),
    variant: 'primary',
    confirmText: intl.string(t.OK),
    onConfirm,
  })),
};
