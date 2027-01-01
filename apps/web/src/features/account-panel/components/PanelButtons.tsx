import { HeadphonesControl } from './HeadphonesControl';
import { MicrophoneControl } from './MicrophoneControl';
import styles from './PanelButtons.module.css';
import { SettingsButton } from './SettingsButton';

export const PanelButtons = () => (
  <div className={styles.buttons}>
    <MicrophoneControl />
    <HeadphonesControl />
    <SettingsButton />
  </div>
);
