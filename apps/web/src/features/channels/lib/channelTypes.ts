import { intl, t } from '@discord-react/intl';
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

const DETAILS = {
  [ChannelType.GuildText]: { name: t.TEXT_CHANNEL_TYPE, desc: t.CREATE_TEXT_CHANNEL_DESCRIPTION },
  [ChannelType.GuildVoice]: { name: t.VOICE_CHANNEL_TYPE, desc: t.CREATE_VOICE_CHANNEL_DESCRIPTION },
  [ChannelType.GuildForum]: { name: t.FORUM_CHANNEL_TYPE, desc: t.FORUM_CHANNEL_DESCRIPTION },
  [ChannelType.GuildMedia]: { name: t.MEDIA_CHANNEL_TYPE, desc: t.CREATE_MEDIA_CHANNEL_DESCRIPTION },
  [ChannelType.GuildAnnouncement]: { name: t.NEWS_CHANNEL_TYPE, desc: t.CREATE_NEWS_CHANNEL_DESCRIPTION },
  [ChannelType.GuildStageVoice]: { name: t.STAGE_VOICE_CHANNEL_TYPE, desc: t.CREATE_STAGE_CHANNEL_DESCRIPTION },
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

/** Next to the name of a new channel. Discord only shows the lock for text and voice channels there. */
export const getNewChannelIcon = (type: ChannelType, isPrivate = false) => {
  const hasLock = type === ChannelType.GuildText || type === ChannelType.GuildVoice;

  return getChannelTypeIcon(type, { isPrivate: isPrivate && hasLock });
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
    name: intl.string(DETAILS[type].name),
    desc: intl.string(DETAILS[type].desc),
    value: type,
    leadingIcon: getChannelTypeIcon(type, { isPrivate: isPrivate && canBePrivate(type) }),
  }));
};
