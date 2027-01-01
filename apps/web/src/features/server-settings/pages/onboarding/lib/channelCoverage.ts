import { ChannelType, PermissionFlagsBits } from 'discord-api-types/v10';
import type { Channel, Guild, OnboardingPrompt } from '@discord/core';
import { getEveryonePermissions } from '@/features/channels/lib/permissions';
import { isPrivateChannel, isVocal } from '@/shared/lib/channels';

const { Connect, SendMessages, SendMessagesInThreads, ViewChannel } = PermissionFlagsBits;

export const canEveryone = (guild: Guild, channel: Channel, permission: bigint) => {
  const permissions = guild.roles[guild.id]?.permissions ?? '0';

  return (getEveryonePermissions(channel, guild.id, permissions) & permission) === permission;
};

/** Only these can be default channels. */
export const isPublic = (guild: Guild, channel: Channel) => {
  return canEveryone(guild, channel, isVocal(channel.type) ? ViewChannel | Connect : ViewChannel);
};

export const canEveryoneChat = (guild: Guild, channel: Channel) => {
  const permission = channel.type === ChannelType.GuildForum ? SendMessagesInThreads : SendMessages;

  return isPublic(guild, channel) && canEveryone(guild, channel, permission);
};

type Filter = (channel: Channel) => boolean;

const isIncluded = ({ id, parent_id: parentId }: Channel, ids: ReadonlySet<string>) => {
  return ids.has(id) || (parentId ? ids.has(parentId) : false);
};

/** The public ones of these, also those whose category is in it. */
export const getIncluded = (guild: Guild, channels: Channel[], ids: Iterable<string>, filter: Filter = () => true) => {
  const wanted = new Set(ids);

  return channels.filter((channel) => isIncluded(channel, wanted) && isPublic(guild, channel) && filter(channel));
};

/** What every new member gets at least: the default channels, and the fewest that a required question can give. */
export const getGuaranteed = (
  guild: Guild,
  channels: Channel[],
  defaultIds: Iterable<string>,
  prompts: OnboardingPrompt[],
  filter: Filter = () => true,
) => {
  const result = getIncluded(guild, channels, defaultIds, filter);

  for (const { required, options } of prompts) {
    if (!required || options.length === 0) {
      continue;
    }

    const given = options.map((option) => {
      return getIncluded(
        guild,
        channels,
        option.channel_ids,
        (channel) => filter(channel) && !result.includes(channel),
      );
    });

    result.push(...given.reduce((fewest, next) => (next.length < fewest.length ? next : fewest)));
  }

  return result;
};

/** Which channels new members can get at all. Private ones don't count. */
export const getCoverage = (channels: Channel[], defaultIds: string[], prompts: OnboardingPrompt[]) => {
  const ids = new Set([
    ...defaultIds,
    ...prompts.flatMap(({ options }) => options.flatMap(({ channel_ids: channelIds }) => channelIds)),
  ]);

  const counted = channels.filter((channel) => !isPrivateChannel(channel));
  const missing = counted.filter((channel) => !isIncluded(channel, ids));
  const covered = counted.length - missing.length;

  return { covered, total: counted.length, missing, percent: (covered / counted.length) * 100 };
};

/** Below this, members have a hard time to find channels. */
export const GOOD_COVERAGE = 85;
