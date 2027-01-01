import { intl, t } from '@discord/i18n';
import { Menu, MenuCheckboxItem, MenuControlItem, MenuGroup } from 'discord-mana';
import { useDeviceItem } from '@/features/voice/hooks/useDeviceItem';
import { renderSettingsItem } from '@/features/voice/lib/renderSettingsItem';
import { renderVolumeItem } from '@/features/voice/lib/renderVolumeItem';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import styles from './AudioMenu.module.css';
import { InputLevel } from './InputLevel';

/** How others hear the user. */
export const InputMenu = ({ onClose }: { onClose: () => void }) => {
  const settings = useClientStore('voiceSettings', (state) => state.settings);
  const isConnected = useClientStore('ownVoice', ({ channelId }) => channelId !== null);
  const devices = useDeviceItem('input');
  const isPushToTalk = settings.inputMode === 'push-to-talk';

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
          id: 'input',
          label: intl.string(t.FORM_LABEL_INPUT_VOLUME),
          volume: settings.inputVolume,
          onChange: (inputVolume) => client.voice.setSettings({ inputVolume }),
        })}

        {isConnected && (
          <MenuControlItem
            id="input-level"
            label={intl.string(t.FORM_LABEL_INPUT_LEVEL)}
            interactive={false}
            control={(_props, ref) => <InputLevel ref={ref} className={styles.level} />}
          />
        )}
      </MenuGroup>

      <MenuGroup>
        {settings.pushToTalkKeys.length > 0 && (
          <MenuCheckboxItem
            id="input-mode"
            label={intl.string(t.INPUT_MODE_PTT)}
            checked={isPushToTalk}
            action={() => client.voice.setSettings({ inputMode: isPushToTalk ? 'voice-activity' : 'push-to-talk' })}
          />
        )}

        {renderSettingsItem('voice-settings', intl.string(t.VOICE_SETTINGS))}
      </MenuGroup>
    </Menu>
  );
};
