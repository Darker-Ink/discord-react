import type { VoiceState } from '@discord-react/core';
import clsx from 'clsx';
import {
  Badge,
  HeadphonesDenyIcon,
  HeadphonesSlashIcon,
  MicrophoneDenyIcon,
  MicrophoneSlashIcon,
  Tooltip,
  VideoIcon,
  type MenuIconComponent,
} from 'discord-mana';
import styles from './VoiceUsers.module.css';

interface VoiceIcon {
  label: string;
  Icon: MenuIconComponent;

  /** A moderator did it, so it's red. */
  isByServer?: boolean;
}

const getIcons = ({ mute, deaf, self_mute: isMuted, self_deaf: isDeafened, self_video: hasVideo }: VoiceState) => {
  const icons: VoiceIcon[] = [];

  if (mute) {
    icons.push({ label: 'Server Muted', Icon: MicrophoneDenyIcon, isByServer: true });
  } else if (isMuted) {
    icons.push({ label: 'Muted', Icon: MicrophoneSlashIcon });
  }

  if (deaf) {
    icons.push({ label: 'Server Deafened', Icon: HeadphonesDenyIcon, isByServer: true });
  } else if (isDeafened) {
    icons.push({ label: 'Deafened', Icon: HeadphonesSlashIcon });
  }

  if (hasVideo) {
    icons.push({ label: 'Video', Icon: VideoIcon });
  }

  return icons;
};

/** What someone turned on or off in a voice channel. */
export const VoiceUserIcons = ({ state }: { state: VoiceState }) => (
  <div className={styles.icons}>
    {getIcons(state).map(({ label, Icon, isByServer }) => (
      <Tooltip key={label} text={label}>
        <Icon
          className={clsx(styles.icon, isByServer && styles.byServer)}
          size="xs"
          color="currentColor"
          aria-label={label}
        />
      </Tooltip>
    ))}

    {state.self_stream && <Badge type={{ text: 'Live' }} variant="notification" />}
  </div>
);
