import { defineConfirm } from '@/features/modals';

interface Guild {
  id: string;
  name: string;
}

export const guildModals = {
  leaveGuild: defineConfirm(({ guild }: { guild: Guild }) => ({
    title: `Leave '${guild.name}'`,
    subtitle: (
      <>
        Are you sure you want to leave <strong>{guild.name}</strong>? You won't be able to rejoin this server unless you
        are re-invited.
      </>
    ),
    confirmText: 'Leave Server',
    onConfirm: () => {},
  })),
};
