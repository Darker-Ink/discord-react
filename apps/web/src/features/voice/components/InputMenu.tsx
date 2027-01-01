import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup } from 'discord-mana';
import { useInputItems } from '@/features/voice/hooks/useInputItems';
import { renderSettingsItem } from '@/features/voice/lib/renderSettingsItem';
import styles from './AudioMenu.module.css';

/** How others hear the user. */
export const InputMenu = ({ onClose }: { onClose: () => void }) => {
  const { devices, profile, volume, level, pushToTalk } = useInputItems();

  return (
    <Menu
      navId="audio-device-context"
      variant="fixed"
      className={styles.menu}
      aria-label={intl.string(t.AUDIO_DEVICE_ACTIONS)}
      onClose={onClose}
    >
      <MenuGroup>
        {devices}
        {profile}
      </MenuGroup>

      <MenuGroup>
        {volume}
        {level}
      </MenuGroup>

      <MenuGroup>
        {pushToTalk}
        {renderSettingsItem('voice-settings', intl.string(t.VOICE_SETTINGS))}
      </MenuGroup>
    </Menu>
  );
};
