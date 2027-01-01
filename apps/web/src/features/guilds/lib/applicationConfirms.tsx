import type { APIGuild } from 'discord-api-types/v10';
import { defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';

export const confirmLosingProgress = defineConfirm(({ onConfirm }: { onConfirm: () => void }) => ({
  title: 'Are you sure? Your progress will be lost.',
  confirmText: 'Close Anyway',
  onConfirm,
}));

export const applicationConfirms = {
  withdrawApplication: defineConfirm(({ guild }: { guild: Pick<APIGuild, 'id' | 'name'> }) => ({
    title: 'Are you sure?',
    subtitle: (
      <>
        Are you sure you want to withdraw your application from <strong>{guild.name}</strong>?
      </>
    ),
    cancelText: 'Never Mind',
    confirmText: 'Yes',
    onConfirm: () => client.joining.withdrawRequest(guild.id),
  })),

  discardApplication: defineConfirm(({ guildId }: { guildId: string }) => ({
    title: 'Are you sure?',
    subtitle: 'If you discard, you can start a new application from an invite link.',
    cancelText: 'Never Mind',
    confirmText: 'Yes',
    onConfirm: () => client.joining.withdrawRequest(guildId),
  })),
};
