import { intl, t } from '@discord/i18n';
import { defineConfirm, defineModal } from '@/features/modals';
import { client } from '@/shared/lib/client';

export const previewModals = {
  welcome: defineModal(() => import('./components/WelcomeModal').then((module) => module.WelcomeModal)),

  withdrawRequest: defineConfirm(({ guildId }: { guildId: string }) => ({
    title: intl.string(t.MODIFY_FOLLOWED_NEWS_HEADER),
    subtitle: intl.string(t.MEMBER_VERIFICATION_CANCEL_APPLICATION_SUBTITLE),
    confirmText: intl.string(t.CONFIRM),
    onConfirm: () => client.joining.withdrawRequest(guildId),
  })),
};
