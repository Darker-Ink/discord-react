import type { Channel } from '@discord/core';
import type { APIWebhook } from 'discord-api-types/v10';
import { getFormattedChannelName } from '@/shared/lib/channelNames';
import { getAvatarURL } from '@/shared/lib/avatars';

export const MAX_WEBHOOK_NAME_LENGTH = 80;

export interface WebhookCardProps {
  guildId: string;
  webhook: APIWebhook;

  /** Where it can be moved. */
  channels: Channel[];

  isOpen: boolean;
  isNew: boolean;
}

export const getWebhookPicture = ({ id, name }: APIWebhook, avatar: string | null) => {
  return avatar?.startsWith('data:')
    ? avatar
    : getAvatarURL({ id, username: name ?? '', global_name: null, discriminator: '0000', avatar }, null, { size: 128 });
};

export const toChannelOptions = (channels: Channel[]) => {
  return channels.map((channel) => ({
    id: channel.id,
    value: channel.id,
    label: getFormattedChannelName(channel),
  }));
};
