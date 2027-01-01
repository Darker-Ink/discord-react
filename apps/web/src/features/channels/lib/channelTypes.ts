import { ChannelType, GuildFeature, PermissionFlagsBits } from 'discord-api-types/v10';
import type { RadioGroupOption } from 'discord-mana';
import { getChannelTypeIcon } from '@/shared/components/ChannelIcon';
import { hasPermission, type GuildInfo, type OwnMember } from './permissions';

export type CreatableChannelType =
  | ChannelType.GuildText
  | ChannelType.GuildVoice
  | ChannelType.GuildForum
  | ChannelType.GuildMedia
  | ChannelType.GuildAnnouncement
  | ChannelType.GuildStageVoice;

const DETAILS: Record<CreatableChannelType, { name: string; desc: string }> = {
  [ChannelType.GuildText]: { name: 'Text', desc: 'Send messages, images, GIFs, emoji, opinions, and puns' },
  [ChannelType.GuildVoice]: { name: 'Voice', desc: 'Hang out together with voice, video, and screen share' },
  [ChannelType.GuildForum]: { name: 'Forum', desc: 'Create a space for organized discussions' },
  [ChannelType.GuildMedia]: { name: 'Media', desc: 'Share videos, photos, and files with your members.' },

  [ChannelType.GuildAnnouncement]: {
    name: 'Announcement',
    desc: 'Important updates for people in and out of the server',
  },

  [ChannelType.GuildStageVoice]: { name: 'Stage', desc: 'Host events, panels, and Q&As for an audience' },
};

const isCommunity = ({ features }: GuildInfo) => features.includes(GuildFeature.Community);

const canCreateMedia = (guild: GuildInfo) => {
  // The API types don't have CREATOR_MONETIZABLE.
  const features: string[] = guild.features;

  return (
    isCommunity(guild) &&
    (features.includes('CREATOR_MONETIZABLE') || features.includes(GuildFeature.CreatorMonetizableProvisional))
  );
};

const canCreateStage = (guild: GuildInfo, member: OwnMember) => {
  return (
    isCommunity(guild) &&
    hasPermission(guild, member, PermissionFlagsBits.ManageRoles | PermissionFlagsBits.ManageChannels)
  );
};

/** Everyone can see announcements, and stages have their own moderators instead. */
export const canBePrivate = (type: ChannelType) => {
  return type !== ChannelType.GuildAnnouncement && type !== ChannelType.GuildStageVoice;
};

/** Not every server can have every type. */
export const canCreateType = (type: CreatableChannelType, guild: GuildInfo, member: OwnMember) => {
  switch (type) {
    case ChannelType.GuildMedia:
      return canCreateMedia(guild);

    case ChannelType.GuildAnnouncement:
      return guild.features.includes(GuildFeature.News);

    case ChannelType.GuildStageVoice:
      return canCreateStage(guild, member);

    default:
      return true;
  }
};

export const createTypeOptions = <Type extends CreatableChannelType>(
  types: Type[],
  isPrivate = false,
): RadioGroupOption<Type>[] => {
  return types.map((type) => ({
    ...DETAILS[type],
    value: type,
    leadingIcon: getChannelTypeIcon(type, { isPrivate: isPrivate && canBePrivate(type) }),
  }));
};
