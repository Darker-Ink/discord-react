import { isNsfwChannel, Permissions } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { MessageFlags, type APIMessage, type APIMessageSnapshot } from 'discord-mana';
import { client } from '@/shared/lib/client';
import type { ChannelSummary } from '@/shared/lib/channels';
import type { ChannelDestination, Destination } from './destinations';

type Content = APIMessage | APIMessageSnapshot['message'];

export interface DestinationProblem {
  text: string;

  /** How many lines it may take. */
  lines: number;
}

const getStickerGuildId = (stickerId: string) => {
  const guilds = Object.values(client.stores.guilds.getState().guilds);

  return guilds.find(({ stickers }) => stickers?.some(({ id }) => id === stickerId))?.id;
};

const getContents = (message: APIMessage): Content[] => [
  message,
  ...(message.message_snapshots ?? []).map((snapshot) => snapshot.message),
];

/** Then there's something left to see where embeds aren't allowed. */
export const canGoWithoutEmbeds = (message: APIMessage) => {
  const [, ...forwarded] = getContents(message);

  return (
    message.content !== '' ||
    forwarded.some(({ content, attachments = [] }) => content !== '' || attachments.length > 0)
  );
};

const isAgeRestricted = ({ id, parent_id: parentId, guild_id: guildId }: ChannelSummary) => {
  const { channels } = client.stores.channels.getState();
  const channel = channels[id];

  return (
    channel !== undefined &&
    isNsfwChannel(channel, channels[parentId ?? ''], client.stores.guilds.getState().guilds[guildId ?? ''])
  );
};

interface Need {
  permission: bigint;
  isNeeded: (content: Content, destination: ChannelDestination, message: APIMessage) => boolean;
  problem: PlainMessage;
}

const NEEDS: Need[] = [
  {
    permission: Permissions.AttachFiles,
    isNeeded: ({ attachments = [] }) => attachments.length > 0,
    problem: t.MESSAGE_CHANNEL_ATTACHMENTS_DISABLED,
  },
  {
    permission: Permissions.EmbedLinks,
    isNeeded: ({ embeds = [] }, _, message) => embeds.length > 0 && !canGoWithoutEmbeds(message),
    problem: t.MESSAGE_CHANNEL_EMBEDS_DISABLED,
  },
  {
    permission: Permissions.UseExternalStickers,
    problem: t.MESSAGE_CHANNEL_EXTERNAL_STICKERS_DISABLED,

    isNeeded: ({ sticker_items: stickers = [] }, { guild }) => {
      return stickers.some(({ id }) => {
        const guildId = getStickerGuildId(id);

        return guildId !== undefined && guildId !== guild?.id;
      });
    },
  },
  {
    permission: Permissions.SendVoiceMessages,
    isNeeded: ({ flags = 0 }) => (flags & MessageFlags.IsVoiceMessage) !== 0,
    problem: t.MESSAGE_CHANNEL_VOICE_MESSAGES_DISABLED,
  },
];

/** Why the message can't be forwarded there, or undefined when it can. */
export const getForwardProblem = (
  message: APIMessage,
  origin: ChannelSummary | undefined,
  destination: Destination,
): DestinationProblem | undefined => {
  if (origin && isAgeRestricted(origin) && !(destination.type === 'channel' && isAgeRestricted(destination.channel))) {
    return { text: intl.string(t.MESSAGE_FORWARDING_NSFW_NOT_ALLOWED), lines: 2 };
  }

  if (destination.type !== 'channel' || destination.permissions === undefined) {
    return;
  }

  const { permissions } = destination;
  const contents = getContents(message);

  const missing = NEEDS.find(({ permission, isNeeded }) => {
    return (permissions & permission) === 0n && contents.some((content) => isNeeded(content, destination, message));
  });

  return missing && { text: intl.string(missing.problem), lines: 1 };
};
