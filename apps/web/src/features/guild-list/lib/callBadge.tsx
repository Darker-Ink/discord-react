import clsx from 'clsx';
import {
  CalendarIcon,
  IconBadge,
  ScreenIcon,
  StageIcon,
  VideoIcon,
  VoiceNormalIcon,
  type BlobMaskProps,
} from 'discord-mana';
import styles from './CallBadge.module.css';

export type CallBadgeKind = 'event' | 'stage' | 'stream' | 'video' | 'voice';

export interface CallBadgeState {
  kind: CallBadgeKind;

  /** This device is in the call. */
  isJoined: boolean;
}

const ICONS = {
  event: CalendarIcon,
  stage: StageIcon,
  stream: ScreenIcon,
  video: VideoIcon,
  voice: VoiceNormalIcon,
} satisfies Record<CallBadgeKind, unknown>;

/** Props for the BlobMask: how people talk there. Without a state there's no badge. */
export const getCallBadge = (state: CallBadgeState | null): Pick<BlobMaskProps, 'upperBadge'> => {
  if (!state) {
    return {};
  }

  return {
    upperBadge: (
      <IconBadge
        icon={ICONS[state.kind]}
        className={clsx(styles.badge, state.isJoined && styles.joined)}
        disableColor
      />
    ),
  };
};
