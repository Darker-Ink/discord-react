import type { APIGuild } from 'discord-api-types/v10';
import { defineConfirm } from '@/features/modals';
import { leaveGuild } from './lib/actions';

type GuildName = Pick<APIGuild, 'id' | 'name'>;

export const guildModals = {
  leaveGuild: defineConfirm(({ guild }: { guild: GuildName }) => ({
    title: `Leave '${guild.name}'`,
    subtitle: (
      <>
        Are you sure you want to leave <strong>{guild.name}</strong>? You won't be able to rejoin this server unless you
        are re-invited.
      </>
    ),
    confirmText: 'Leave Server',
    onConfirm: () => leaveGuild(guild.id),
  })),
};
