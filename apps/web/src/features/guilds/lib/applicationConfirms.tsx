import { intl, t } from '@discord/i18n';
import type { APIGuild } from 'discord-api-types/v10';
import { defineAlert, defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';

export const confirmLosingProgress = defineConfirm(({ onConfirm }: { onConfirm: () => void }) => ({
  title: intl.string(t.MEMBER_VERIFICATION_PROGRESS_LOST_TITLE),
  confirmText: intl.string(t.MEMBER_VERIFICATION_PROGRESS_LOST_CONTINUE),
  onConfirm,
}));

interface WithdrawnProps {
  onWithdrawn?: () => void;
}

const withdraw = async (guildId: string, onWithdrawn?: () => void) => {
  await client.joining.withdrawRequest(guildId);
  onWithdrawn?.();
};

export const applicationConfirms = {
  withdrawApplication: defineConfirm(
    ({ guild, onWithdrawn }: WithdrawnProps & { guild: Pick<APIGuild, 'id' | 'name'> }) => ({
      title: intl.string(t.MEMBER_VERIFICATION_CONFIRM_LEAVE_TITLE),
      subtitle: intl.format(t.MEMBER_VERIFICATION_WITHDRAW_APPLICATION_CONFIRMATION, { name: guild.name }),
      cancelText: intl.string(t.NEVERMIND),
      confirmText: intl.string(t.YES_TEXT),
      onConfirm: () => withdraw(guild.id, onWithdrawn),
    }),
  ),

  discardApplication: defineConfirm(({ guildId, onWithdrawn }: WithdrawnProps & { guildId: string }) => ({
    title: intl.string(t.MEMBER_VERIFICATION_CONFIRM_LEAVE_TITLE),
    subtitle: intl.string(t.MEMBER_VERIFICATION_DISCARD_APPLICATION_CONFIRMATION),
    cancelText: intl.string(t.NEVERMIND),
    confirmText: intl.string(t.YES_TEXT),
    onConfirm: () => withdraw(guildId, onWithdrawn),
  })),

  /** Shown to moderators who answer someone that can't join anymore. */
  applicantNotEligible: defineAlert(() => ({
    title: intl.string(t.GUILD_JOIN_REQUEST_USER_NOT_ELIGIBLE_TITLE),
    subtitle: intl.string(t.GUILD_JOIN_REQUEST_USER_NOT_ELIGIBLE_DESCRIPTION),
  })),
};
