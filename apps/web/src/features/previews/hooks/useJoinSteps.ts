import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { guildModals } from '@/features/guilds';
import { openJoinForm } from '@/features/previews/lib/openJoinForm';
import { previewModals } from '@/features/previews/modals';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** What's left to do for someone who is in the server but can't talk yet, or what they're waiting for. */
export const useJoinSteps = (guild: Guild) => {
  const request = useClientStore('joinRequests', ({ requests }) => requests[guild.id]);

  switch (request?.application_status) {
    case 'SUBMITTED':
      return {
        isStart: false,
        message: intl.string(t.MEMBER_VERIFICATION_APPLICATION_CONFIRMATION_TITLE),
        note: intl.string(t.MEMBER_VERIFICATION_APPLICATION_CONFIRMATION_SUBTITLE),
        action: intl.string(t.MEMBER_VERIFICATION_CANCEL_APPLICATION),
        onAction: () => void previewModals.withdrawRequest.open({ guildId: guild.id }),
      };

    case 'REJECTED':
      return {
        isStart: false,
        message: intl.string(t.MEMBER_VERIFICATION_REJECTED_TITLE),
        action: intl.string(t.MEMBER_VERIFICATION_LEARN_MORE),

        onAction: () =>
          void guildModals.applicationDenied.open({
            guild,
            reason: request.rejection_reason,
            isMember: true,
            onReapply: () => void openJoinForm(guild.id),
          }),
      };

    default:
      return {
        isStart: true,
        message: intl.string(t.MEMBER_VERIFICATION_CHAT_BLOCKER_TEXT),
        action: intl.string(t.MEMBER_VERIFICATION_NOTICE_CTA),
        onAction: () => void openJoinForm(guild.id),
      };
  }
};
