import { intl, t } from '@discord/i18n';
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
    title: intl.string(t.CONFIRM_CHANNEL_DRAG_TITLE),

    subtitle: intl.format(t.SYNC_PERMISSIONS_EXPLANATION, {
      channelName: getChannelLabel(channel),
      categoryName: category.name ?? '',
    }),

    confirmText: intl.string(t.SYNC_PERMISSIONS),
    cancelText: intl.string(t.KEEP_PERMISSIONS),
    onConfirm:
      onSync ??
      (() => client.channels.update(channel.id, { permission_overwrites: category.permission_overwrites ?? [] })),
    onCancel: onKeep,
  })),
};
