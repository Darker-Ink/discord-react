import type { APIOverwrite } from 'discord-api-types/v10';
import { defineConfirm } from '@/features/modals';
import { getChannelLabel, type ChannelSummary } from '@/shared/lib/channels';
import { client } from '@/shared/lib/client';

interface SyncedChannel {
  channel: ChannelSummary;
  category: Pick<ChannelSummary, 'name'> & { permission_overwrites?: APIOverwrite[] };

  /** Replaces the request, for when the channel is moved in the same one. */
  onSync?: () => unknown;

  /** Chosen to keep the permissions it has. */
  onKeep?: () => void;
}

export const permissionConfirms = {
  syncPermissions: defineConfirm(({ channel, category, onSync, onKeep }: SyncedChannel) => ({
    title: 'Sync permissions?',
    subtitle: (
      <>
        Would you like to sync <strong>{getChannelLabel(channel)}</strong> permissions with{' '}
        <strong>{category.name}</strong>?
      </>
    ),
    confirmText: 'Sync Permissions',
    cancelText: 'Keep Current Permissions',
    onConfirm:
      onSync ??
      (() => client.channels.update(channel.id, { permission_overwrites: category.permission_overwrites ?? [] })),
    onCancel: onKeep,
  })),
};
