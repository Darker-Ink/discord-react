import { intl, t } from '@discord-react/intl';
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
        label={intl.string(isMuted ? t.UNMUTE : t.MUTE)}
        optionsLabel={intl.string(t.ACCOUNT_INPUT_OPTIONS)}
        onToggle={toggleMute}
      />

      <AudioControl
        animation={HEADPHONES}
        isOff={isDeafened}
        label={intl.string(isDeafened ? t.UNDEAFEN : t.DEAFEN)}
        optionsLabel={intl.string(t.ACCOUNT_OUTPUT_OPTIONS)}
        onToggle={toggleDeafen}
      />

      <SettingsButton />
    </div>
  );
};
