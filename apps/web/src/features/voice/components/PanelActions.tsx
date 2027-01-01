import { ChannelType, type Channel } from '@discord/core';
import { useCanShareVideo } from '@/features/voice/hooks/useCanShareVideo';
import { useOwnVoiceState } from '@/features/voice/hooks/useOwnVoiceState';
import { canUseSoundboard } from '@/features/voice/lib/canUseSoundboard';
import { CameraButton } from './CameraButton';
import styles from './PanelActions.module.css';
import { ScreenShareButton } from './ScreenShareButton';
import { SoundboardButton } from './SoundboardButton';

/** What the user can show or play to the others. Only speakers have it in a stage. */
export const PanelActions = ({ channel }: { channel: Channel }) => {
  const state = useOwnVoiceState();
  const canShare = useCanShareVideo(channel);
  const isStage = channel.type === ChannelType.GuildStageVoice;

  if (isStage && (!state || state.suppress || !canShare)) {
    return null;
  }

  return (
    <div className={styles.actions}>
      <CameraButton channel={channel} canShare={canShare} hasText={isStage} />
      <ScreenShareButton channel={channel} canShare={canShare} hasText={isStage} />
      {canUseSoundboard(channel) && <SoundboardButton channel={channel} />}
    </div>
  );
};
