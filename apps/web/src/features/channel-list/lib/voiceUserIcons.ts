import type { VoiceState } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  CircleErrorIcon,
  EyeIcon,
  HeadphonesDenyIcon,
  HeadphonesSlashIcon,
  MicrophoneDenyIcon,
  MicrophoneSlashIcon,
  SoundboardDenyIcon,
  VideoIcon,
  VideoSlashIcon,
  type MenuIconComponent,
} from 'discord-mana';
import type { LocalVoiceUser } from '@/features/channel-list/hooks/useVoiceUser';

export interface VoiceIcon {
  label: string;
  Icon: MenuIconComponent;

  /** Red for what a moderator did, yellow for trouble. */
  tone?: 'server' | 'warning';
}

const getMicrophone = ({ mute }: VoiceState, { isMutedByUser, selfMute }: LocalVoiceUser): VoiceIcon | null => {
  if (isMutedByUser) {
    return { label: intl.string(t.LOCAL_MUTED), Icon: MicrophoneDenyIcon, tone: mute ? 'server' : undefined };
  }

  if (mute) {
    return { label: intl.string(t.SERVER_MUTED), Icon: MicrophoneDenyIcon, tone: 'server' };
  }

  return selfMute ? { label: intl.string(t.VOICE_CHANNEL_MUTED), Icon: MicrophoneSlashIcon } : null;
};

const getHeadphones = ({ deaf }: VoiceState, { selfDeaf }: LocalVoiceUser): VoiceIcon | null => {
  if (deaf) {
    return { label: intl.string(t.SERVER_DEAFENED), Icon: HeadphonesDenyIcon, tone: 'server' };
  }

  return selfDeaf ? { label: intl.string(t.VOICE_CHANNEL_DEAFENED), Icon: HeadphonesSlashIcon } : null;
};

const getVideo = ({ self_video: hasVideo }: VoiceState, { isVideoDisabled }: LocalVoiceUser): VoiceIcon | null => {
  if (!hasVideo) {
    return null;
  }

  return isVideoDisabled
    ? { label: intl.string(t.LOCAL_VIDEO_DISABLED), Icon: VideoSlashIcon }
    : { label: intl.string(t.VIDEO), Icon: VideoIcon };
};

/** What's turned on or off for someone in a voice channel, in the order it's shown. */
export const getVoiceIcons = (state: VoiceState, local: LocalVoiceUser): VoiceIcon[] => {
  return [
    local.isSoundboardMuted && { label: intl.string(t.VOICE_CHANNEL_SOUNDBOARD_MUTED), Icon: SoundboardDenyIcon },
    getMicrophone(state, local),
    getHeadphones(state, local),
    getVideo(state, local),
    local.hasTrouble && {
      label: intl.string(t.NOTICE_USER_DISCONNECTED),
      Icon: CircleErrorIcon,
      tone: 'warning' as const,
    },
    local.isWatched && { label: intl.string(t.WATCH_STREAM_WATCHING), Icon: EyeIcon },
  ].filter((icon) => icon !== null && icon !== false);
};

/** The most important one, for screen readers. */
export const getVoiceUserLabel = (name: string, state: VoiceState, local: LocalVoiceUser) => {
  const reason =
    getHeadphones(state, local) ??
    getMicrophone(state, local) ??
    getVoiceIcons(state, { ...local, hasTrouble: false, isWatched: false }).find(
      ({ Icon }) => Icon === SoundboardDenyIcon,
    );

  return reason ? intl.formatToPlainString(t.VOICE_PANEL_USER_TOOLTIP, { userName: name, status: reason.label }) : name;
};
