import { ChannelType, isRestricted, type Channel, type Guild } from '@discord-react/core';
import { intl, t, type PlainMessage } from '@discord-react/intl';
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

interface Look {
  Icon: MenuIconComponent;
  label: PlainMessage;
}

interface Looks {
  normal: Look;

  /** Not everyone can see the channel. */
  limited: Look;

  /** Stages don't have it. */
  ageRestricted?: Look;

  /** The user can't connect, so only voice channels and stages have it. */
  locked?: Look;
}

const TEXT_LOOKS: Looks = {
  normal: { Icon: TextIcon, label: t.CHANNEL_TOOLTIP_TEXT },
  limited: { Icon: TextLockIcon, label: t.CHANNEL_TOOLTIP_TEXT_LIMITED },
  ageRestricted: { Icon: TextWarningIcon, label: t.CHANNEL_TOOLTIP_TEXT_NSFW },
};

const LOOKS: Partial<Record<ChannelType, Looks>> = {
  [ChannelType.GuildAnnouncement]: {
    normal: { Icon: AnnouncementsIcon, label: t.CHANNEL_TOOLTIP_ANNOUNCEMENTS },
    limited: { Icon: AnnouncementsLockIcon, label: t.CHANNEL_TOOLTIP_ANNOUNCEMENTS_LIMITED },
    ageRestricted: { Icon: AnnouncementsWarningIcon, label: t.CHANNEL_TOOLTIP_ANNOUNCEMENTS_NSFW },
  },

  [ChannelType.GuildForum]: {
    normal: { Icon: ForumIcon, label: t.FORUM },
    limited: { Icon: ForumLockIcon, label: t.CHANNEL_TOOLTIP_FORUM_LIMITED },
    ageRestricted: { Icon: ForumWarningIcon, label: t.CHANNEL_TOOLTIP_FORUM_NSFW },
  },

  [ChannelType.GuildMedia]: {
    normal: { Icon: ImageIcon, label: t.MEDIA_CHANNEL },
    limited: { Icon: ImageLockIcon, label: t.CHANNEL_TOOLTIP_MEDIA_LIMITED },
    ageRestricted: { Icon: ImageWarningIcon, label: t.CHANNEL_TOOLTIP_MEDIA_NSFW },
  },

  [ChannelType.GuildVoice]: {
    normal: { Icon: VoiceNormalIcon, label: t.CHANNEL_TOOLTIP_VOICE },
    limited: { Icon: VoiceLockIcon, label: t.CHANNEL_TOOLTIP_VOICE_LIMITED },
    ageRestricted: { Icon: VoiceWarningIcon, label: t.CHANNEL_TOOLTIP_VOICE_NSFW },
    locked: { Icon: LockIcon, label: t.CHANNEL_TOOLTIP_VOICE_LOCKED },
  },

  [ChannelType.GuildStageVoice]: {
    normal: { Icon: StageIcon, label: t.CHANNEL_TOOLTIP_STAGE },
    limited: { Icon: StageLockIcon, label: t.CHANNEL_TOOLTIP_STAGE_LIMITED },
    locked: { Icon: LockIcon, label: t.CHANNEL_TOOLTIP_STAGE_LOCKED },
  },
};

const getLook = (channel: Channel, guild: Guild, isLocked: boolean): Look => {
  const looks = LOOKS[channel.type] ?? TEXT_LOOKS;

  if (channel.id === guild.rules_channel_id) {
    return { Icon: BookCheckIcon, label: t.CHANNEL_TOOLTIP_RULES };
  }

  if (isLocked && looks.locked) {
    return looks.locked;
  }

  if (channel.nsfw && looks.ageRestricted) {
    return looks.ageRestricted;
  }

  return isRestricted(guild, channel) ? looks.limited : looks.normal;
};

/** The icon of a server channel and what it means. A locked channel is one that the user can't open. */
export const getChannelIcon = (channel: Channel, guild: Guild, isLocked: boolean) => {
  const { Icon, label } = getLook(channel, guild, isLocked);

  return { Icon, label: intl.string(label) };
};
