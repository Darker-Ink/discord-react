import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup } from 'discord-mana';
import { useDeviceItem } from '@/features/voice/hooks/useDeviceItem';
import { renderSettingsItem } from '@/features/voice/lib/renderSettingsItem';
import { renderVolumeItem } from '@/features/voice/lib/renderVolumeItem';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import styles from './AudioMenu.module.css';

/** How the user hears others. */
export const OutputMenu = ({ onClose }: { onClose: () => void }) => {
  const volume = useClientStore('voiceSettings', ({ settings }) => settings.outputVolume);
  const devices = useDeviceItem('output');

  return (
    <Menu
      navId="audio-device-context"
      variant="fixed"
      className={styles.menu}
      aria-label={intl.string(t.AUDIO_DEVICE_ACTIONS)}
      onClose={onClose}
    >
      <MenuGroup>{devices}</MenuGroup>

      <MenuGroup>
        {renderVolumeItem({
          id: 'output',
          label: intl.string(t.FORM_LABEL_OUTPUT_VOLUME),
          volume,
          onChange: (outputVolume) => client.voice.setSettings({ outputVolume }),
        })}
      </MenuGroup>

      <MenuGroup>{renderSettingsItem('voice-settings', intl.string(t.VOICE_SETTINGS))}</MenuGroup>
    </Menu>
  );
};
