import type { Guild, NewMemberAction, ResourceChannel, Channel } from '@discord/core';
import { channelModals } from '@/features/channels';
import { canHaveResource } from '@/features/server-settings/pages/onboarding/lib/resourceChannels';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { getGuideIconURL } from '@/shared/lib/cdn';
import { getGuildChannels } from '@/shared/lib/guildData';
import { guideDraft } from './guideDraft';
import { getSavedGuide } from './savedOnboarding';

const getGuide = (guildId: string) => guideDraft.getValues(getSavedGuide(guildId));

/** A hash becomes a URL. New pictures stay as they are. */
export const getPictureURL = (
  kind: 'resource-channels' | 'new-member-actions',
  { channel_id: channelId, icon }: Pick<NewMemberAction, 'channel_id' | 'icon'>,
) => {
  return icon && !icon.startsWith('data:') ? getGuideIconURL(kind, channelId, icon) : (icon ?? null);
};

/** The windows give back a URL when the picture stayed. */
const toIcon = (url: string | null, before: Pick<NewMemberAction, 'icon'> | undefined) => {
  return url?.startsWith('data:') || !url ? url : (before?.icon ?? null);
};

const replace = <Item>(items: Item[], before: Item | undefined, after: Item) => {
  return before ? items.map((item) => (item === before ? after : item)) : [...items, after];
};

export const openTask = (guild: Guild, task?: NewMemberAction) => {
  const { new_member_actions: tasks } = getGuide(guild.id);

  void channelModals.newMemberTask.open({
    guildId: guild.id,
    everyonePermissions: guild.roles[guild.id]?.permissions ?? '0',
    channels: getGuildChannels(guild.id),
    usedChannelIds: tasks.map(({ channel_id: id }) => id),

    task: task && {
      channel_id: task.channel_id,
      action_type: task.action_type === 1 ? 1 : 0,
      title: task.title,
      description: task.description ?? '',
      emoji: task.emoji?.name ? { id: task.emoji.id, name: task.emoji.name, animated: task.emoji.animated } : null,
      icon: getPictureURL('new-member-actions', task),
    },

    onSave: (saved) => {
      guideDraft.change({ new_member_actions: replace(tasks, task, { ...saved, icon: toIcon(saved.icon, task) }) });
    },

    onDelete: () => guideDraft.change({ new_member_actions: tasks.filter((other) => other !== task) }),
  });
};

export const openResourceEditor = (guild: Guild, resource?: ResourceChannel) => {
  const { resource_channels: resources } = getGuide(guild.id);

  void serverSettingsModals.resource.open({
    resource: resource && {
      channel_id: resource.channel_id,
      title: resource.title,
      description: resource.description ?? '',
      icon: getPictureURL('resource-channels', resource),
    },

    channels: getGuildChannels(guild.id).filter((channel) => {
      const isUsed = resources.some(({ channel_id: id }) => id === channel.id);

      return channel.id === resource?.channel_id || (!isUsed && canHaveResource(guild, channel));
    }),

    onSave: (saved) => {
      const changed = { ...resource, ...saved, emoji: resource?.emoji ?? null, icon: toIcon(saved.icon, resource) };

      guideDraft.change({ resource_channels: replace(resources, resource, changed) });
    },

    onRemove: () => guideDraft.change({ resource_channels: resources.filter((other) => other !== resource) }),
  });
};

export const addResource = (guildId: string, channel: Channel) => {
  const resource = { channel_id: channel.id, title: channel.name ?? '', description: '', emoji: null, icon: null };

  guideDraft.change({ resource_channels: [...getGuide(guildId).resource_channels, resource] });
};
