import { toggleDeafen, toggleMute, useIsDeafened, useIsMuted } from '@/features/account-panel/lib/audioState';
import { HEADPHONES, MICROPHONE } from '@/features/account-panel/lib/audioAnimations';
import { AudioControl } from './AudioControl';
import styles from './PanelButtons.module.css';
import { SettingsButton } from './SettingsButton';

export const PanelButtons = () => {
  const isMuted = useIsMuted();
  const isDeafened = useIsDeafened();

  return (
    <div className={styles.buttons}>
      <AudioControl
        animation={MICROPHONE}
        isOff={isMuted}
        label={isMuted ? 'Unmute' : 'Mute'}
        optionsLabel="Input Options"
        onToggle={toggleMute}
      />

      <AudioControl
        animation={HEADPHONES}
        isOff={isDeafened}
        label={isDeafened ? 'Undeafen' : 'Deafen'}
        optionsLabel="Output Options"
        onToggle={toggleDeafen}
      />

      <SettingsButton />
    </div>
  );
};
