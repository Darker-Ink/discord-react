import type { Channel } from '@discord/core';
import { EventPrompts } from '@/features/events';
import { canUseSoundboard, useCanShareVideo } from '@/features/voice';
import { CallMoreButton } from './CallMoreButton';
import { CameraButton } from './CameraButton';
import styles from './CallControls.module.css';
import { LeaveButton } from './LeaveButton';
import { MicrophoneButton } from './MicrophoneButton';
import { ShareButton } from './ShareButton';
import { SoundboardButton } from './SoundboardButton';
import { TraySection } from './TraySection';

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
      <div className={styles.prompts}>
        <EventPrompts channel={channel} isDismissible />
      </div>

      <TraySection>
        <MicrophoneButton />
        <CameraButton channel={channel} canShare={canShare} />
      </TraySection>

      {!isSmall && (
        <TraySection>
          <ShareButton channel={channel} canShare={canShare} />
          {canUseSoundboard(channel) && <SoundboardButton channel={channel} />}
          <CallMoreButton channel={channel} />
        </TraySection>
      )}

      <LeaveButton channel={channel} />
    </div>
  );
};
