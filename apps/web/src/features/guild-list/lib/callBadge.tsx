import clsx from 'clsx';
import { IconBadge, ScreenIcon, VideoIcon, VoiceNormalIcon, type BlobMaskProps } from 'discord-mana';
import styles from './CallBadge.module.css';

interface CallBadgeState {
  hasVideo: boolean;
  isStreaming: boolean;

  /** This device is in the call. */
  isJoined: boolean;
}

const getIcon = ({ hasVideo, isStreaming }: CallBadgeState) => {
  if (isStreaming) {
    return ScreenIcon;
  }

  return hasVideo ? VideoIcon : VoiceNormalIcon;
};

/** Props for the BlobMask: how people talk there. Without a state there's no badge. */
export const getCallBadge = (state: CallBadgeState | null): Pick<BlobMaskProps, 'upperBadge'> => {
  if (!state) {
    return {};
  }

  return {
    upperBadge: (
      <IconBadge icon={getIcon(state)} className={clsx(styles.badge, state.isJoined && styles.joined)} disableColor />
    ),
  };
};
