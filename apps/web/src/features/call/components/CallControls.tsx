import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MoreHorizontalIcon } from 'discord-mana';
import { canUseSoundboard, useCanShareVideo } from '@/features/voice';
import { CameraButton } from './CameraButton';
import styles from './CallControls.module.css';
import { LeaveButton } from './LeaveButton';
import { MicrophoneButton } from './MicrophoneButton';
import { MoreMenu } from './MoreMenu';
import { ShareButton } from './ShareButton';
import { SoundboardButton } from './SoundboardButton';
import { TrayButton } from './TrayButton';

interface CallControlsProps {
  channel: Channel;

  /** Without the buttons that there isn't always room for. */
  isSmall?: boolean;
}

/** The buttons under a call that the user is in. */
export const CallControls = ({ channel, isSmall = false }: CallControlsProps) => {
  const canShare = useCanShareVideo(channel);

  return (
    <div className={styles.controls}>
      <div className={styles.section}>
        <MicrophoneButton />
        <CameraButton channel={channel} canShare={canShare} />
      </div>

      {!isSmall && (
        <div className={styles.section}>
          <ShareButton channel={channel} canShare={canShare} />
          {canUseSoundboard(channel) && <SoundboardButton channel={channel} />}

          <TrayButton
            label={intl.string(t.MORE_OPTIONS)}
            icon={<MoreHorizontalIcon size="custom" color="currentColor" />}
            menu={{ align: 'right', render: (props) => <MoreMenu {...props} channel={channel} /> }}
          />
        </div>
      )}

      <LeaveButton channel={channel} />
    </div>
  );
};
