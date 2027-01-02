import { intl, t } from '@discord/i18n';
import { defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';

export const previewModals = {
  withdrawRequest: defineConfirm(({ guildId }: { guildId: string }) => ({
    title: intl.string(t.MODIFY_FOLLOWED_NEWS_HEADER),
    subtitle: intl.string(t.MEMBER_VERIFICATION_CANCEL_APPLICATION_SUBTITLE),
    confirmText: intl.string(t.CONFIRM),
    onConfirm: () => client.joining.withdrawRequest(guildId),
  })),
};
