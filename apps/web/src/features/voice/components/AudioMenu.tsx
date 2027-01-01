import { intl, t } from '@discord/i18n';
import { Menu, MenuCheckboxItem, MenuGroup } from 'discord-mana';
import { useInputItems } from '@/features/voice/hooks/useInputItems';
import { useOutputItems } from '@/features/voice/hooks/useOutputItems';
import { useOwnAudio } from '@/features/voice/hooks/useOwnAudio';
import { toggleDeafen } from '@/features/voice/lib/ownAudio';
import { renderSettingsItem } from '@/features/voice/lib/renderSettingsItem';
import styles from './AudioMenu.module.css';

/** How others hear the user and how the user hears them, for the call screen, where there are no headphones. */
export const AudioMenu = ({ onClose }: { onClose: () => void }) => {
  const input = useInputItems();
  const output = useOutputItems();
  const { isDeafened } = useOwnAudio();

  return (
    <Menu
      navId="audio-device-context"
      variant="fixed"
      className={styles.menu}
      aria-label={intl.string(t.AUDIO_DEVICE_ACTIONS)}
      onClose={onClose}
    >
      <MenuGroup>
        {input.devices}
        {input.profile}
        {output.devices}
      </MenuGroup>

      <MenuGroup>
        {input.volume}
        {input.level}
        {output.volume}
      </MenuGroup>

      <MenuGroup>
        {input.pushToTalk}
        <MenuCheckboxItem id="deafen" label={intl.string(t.DEAFEN)} checked={isDeafened} action={toggleDeafen} />
        {renderSettingsItem('voice-settings', intl.string(t.VOICE_SETTINGS))}
      </MenuGroup>
    </Menu>
  );
};
