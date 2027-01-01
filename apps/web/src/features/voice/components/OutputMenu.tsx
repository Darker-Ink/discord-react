import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup } from 'discord-mana';
import { useOutputItems } from '@/features/voice/hooks/useOutputItems';
import { renderSettingsItem } from '@/features/voice/lib/renderSettingsItem';
import styles from './AudioMenu.module.css';

/** How the user hears others. */
export const OutputMenu = ({ onClose }: { onClose: () => void }) => {
  const { devices, volume } = useOutputItems();

  return (
    <Menu
      navId="audio-device-context"
      variant="fixed"
      className={styles.menu}
      aria-label={intl.string(t.AUDIO_DEVICE_ACTIONS)}
      onClose={onClose}
    >
      <MenuGroup>{devices}</MenuGroup>
      <MenuGroup>{volume}</MenuGroup>
      <MenuGroup>{renderSettingsItem('voice-settings', intl.string(t.VOICE_SETTINGS))}</MenuGroup>
    </Menu>
  );
};
