import { ChannelType, isRestricted, type Channel, type Guild } from '@discord-react/core';
import {
  AnnouncementsIcon,
  AnnouncementsLockIcon,
  AnnouncementsWarningIcon,
  BookCheckIcon,
  ForumIcon,
  ForumLockIcon,
  ForumWarningIcon,
  ImageIcon,
  ImageLockIcon,
  ImageWarningIcon,
  LockIcon,
  StageIcon,
  StageLockIcon,
  TextIcon,
  TextLockIcon,
  TextWarningIcon,
  VoiceLockIcon,
  VoiceNormalIcon,
  VoiceWarningIcon,
  type MenuIconComponent,
} from 'discord-mana';

interface Icons {
  name: string;
  normal: MenuIconComponent;

  /** Not everyone can see the channel. */
  limited: MenuIconComponent;

  ageRestricted: MenuIconComponent;
}

const TEXT_ICONS: Icons = {
  name: 'Text',
  normal: TextIcon,
  limited: TextLockIcon,
  ageRestricted: TextWarningIcon,
};

const ICONS: Partial<Record<ChannelType, Icons>> = {
  [ChannelType.GuildAnnouncement]: {
    name: 'Announcement',
    normal: AnnouncementsIcon,
    limited: AnnouncementsLockIcon,
    ageRestricted: AnnouncementsWarningIcon,
  },

  [ChannelType.GuildForum]: {
    name: 'Forum',
    normal: ForumIcon,
    limited: ForumLockIcon,
    ageRestricted: ForumWarningIcon,
  },

  [ChannelType.GuildMedia]: {
    name: 'Media',
    normal: ImageIcon,
    limited: ImageLockIcon,
    ageRestricted: ImageWarningIcon,
  },

  [ChannelType.GuildVoice]: {
    name: 'Voice',
    normal: VoiceNormalIcon,
    limited: VoiceLockIcon,
    ageRestricted: VoiceWarningIcon,
  },

  [ChannelType.GuildStageVoice]: {
    name: 'Stage',
    normal: StageIcon,
    limited: StageLockIcon,
    ageRestricted: StageIcon,
  },
};

/** The icon of a server channel and what it means. A locked channel is one that the user can't open. */
export const getChannelIcon = (channel: Channel, guild: Guild, isLocked: boolean) => {
  const icons = ICONS[channel.type] ?? TEXT_ICONS;

  if (channel.id === guild.rules_channel_id) {
    return { Icon: BookCheckIcon, label: 'Rules' };
  }

  if (isLocked) {
    return { Icon: LockIcon, label: `${icons.name} (Locked)` };
  }

  if (channel.nsfw) {
    return { Icon: icons.ageRestricted, label: `${icons.name} (Age-Restricted)` };
  }

  if (isRestricted(guild, channel)) {
    return { Icon: icons.limited, label: `${icons.name} (Limited)` };
  }

  return { Icon: icons.normal, label: icons.name };
};
