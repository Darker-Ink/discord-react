import { SPOILER_CHANNEL_FLAG } from '@discord/core';
import type { FunctionComponent } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import {
  AnnouncementsIcon,
  AnnouncementsLockIcon,
  AnnouncementsSpoilerIcon,
  AnnouncementsWarningIcon,
  AtIcon,
  BookCheckIcon,
  FolderIcon,
  ForumIcon,
  ForumLockIcon,
  ForumSpoilerIcon,
  ForumWarningIcon,
  HubIcon,
  ImageIcon,
  ImageLockIcon,
  ImageWarningIcon,
  StageIcon,
  StageLockIcon,
  TextControllerIcon,
  TextIcon,
  TextLockIcon,
  TextSpoilerIcon,
  TextWarningIcon,
  ThreadIcon,
  ThreadLockIcon,
  ThreadWarningIcon,
  VoiceLockIcon,
  VoiceNormalIcon,
  VoiceNormalSpoilerIcon,
  VoiceWarningIcon,
  type IconProps,
} from 'discord-mana';
import { isPrivateChannel, type ChannelSummary } from '@/shared/lib/channels';

export type ChannelIconComponent = FunctionComponent<IconProps<'color'>>;

/** Everything that changes the icon. The first one that's set wins. */
export interface ChannelIconState {
  isAgeRestricted?: boolean;
  isSpoiler?: boolean;
  isPrivate?: boolean;
}

interface IconSet {
  normal: ChannelIconComponent;
  ageRestricted?: ChannelIconComponent;
  spoiler?: ChannelIconComponent;
  private?: ChannelIconComponent;
}

const ICONS: Record<ChannelType, IconSet> = {
  [ChannelType.GuildText]: {
    normal: TextIcon,
    ageRestricted: TextWarningIcon,
    spoiler: TextSpoilerIcon,
    private: TextLockIcon,
  },

  [ChannelType.GuildVoice]: {
    normal: VoiceNormalIcon,
    ageRestricted: VoiceWarningIcon,
    spoiler: VoiceNormalSpoilerIcon,
    private: VoiceLockIcon,
  },

  [ChannelType.GuildAnnouncement]: {
    normal: AnnouncementsIcon,
    ageRestricted: AnnouncementsWarningIcon,
    spoiler: AnnouncementsSpoilerIcon,
    private: AnnouncementsLockIcon,
  },

  [ChannelType.GuildForum]: {
    normal: ForumIcon,
    ageRestricted: ForumWarningIcon,
    spoiler: ForumSpoilerIcon,
    private: ForumLockIcon,
  },

  [ChannelType.GuildMedia]: {
    normal: ImageIcon,
    ageRestricted: ImageWarningIcon,
    spoiler: ForumSpoilerIcon,
    private: ImageLockIcon,
  },

  [ChannelType.GuildStageVoice]: { normal: StageIcon, private: StageLockIcon },
  [ChannelType.GuildCategory]: { normal: FolderIcon },
  [ChannelType.GuildDirectory]: { normal: HubIcon },
  [ChannelType.PublicThread]: { normal: ThreadIcon, ageRestricted: ThreadWarningIcon },
  [ChannelType.AnnouncementThread]: { normal: ThreadIcon, ageRestricted: ThreadWarningIcon },
  [ChannelType.PrivateThread]: { normal: ThreadLockIcon },
  [ChannelType.DM]: { normal: AtIcon },
  [ChannelType.GroupDM]: { normal: AtIcon },
};

/** For a channel that doesn't exist yet. Use `getChannelIcon` for one that does. */
export const getChannelTypeIcon = (type: ChannelType, state: ChannelIconState = {}): ChannelIconComponent => {
  const icons = ICONS[type] ?? ICONS[ChannelType.GuildText];

  return (
    (state.isAgeRestricted && icons.ageRestricted) ||
    (state.isSpoiler && icons.spoiler) ||
    (state.isPrivate && icons.private) ||
    icons.normal
  );
};

/** The icon as a component, for places like a modal's subtitle. */
export const getChannelIcon = (channel: ChannelSummary, rulesChannelId?: string | null): ChannelIconComponent => {
  if (channel.id === rulesChannelId) {
    return BookCheckIcon;
  }

  if (channel.type === ChannelType.GuildText && channel.linked_lobby) {
    return TextControllerIcon;
  }

  return getChannelTypeIcon(channel.type, {
    isAgeRestricted: channel.nsfw,
    isSpoiler: ((channel.flags ?? 0) & SPOILER_CHANNEL_FLAG) !== 0,
    isPrivate: isPrivateChannel(channel),
  });
};
