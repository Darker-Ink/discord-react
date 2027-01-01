import { applyInputProfile } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuCheckboxItem, MenuControlItem } from 'discord-mana';
import styles from '@/features/voice/components/AudioMenu.module.css';
import { InputLevel } from '@/features/voice/components/InputLevel';
import { renderProfileItem } from '@/features/voice/lib/renderProfileItem';
import { renderVolumeItem } from '@/features/voice/lib/renderVolumeItem';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { useDeviceItem } from './useDeviceItem';

/** How others hear the user, for menus. They read their children, so these can't be components. */
export const useInputItems = () => {
  const settings = useClientStore('voiceSettings', (state) => state.settings);
  const isConnected = useClientStore('ownVoice', ({ channelId }) => channelId !== null);
  const devices = useDeviceItem('input');
  const isPushToTalk = applyInputProfile(settings).inputMode === 'push-to-talk';

  return {
    devices,
    profile: renderProfileItem(settings.inputProfile),

    volume: renderVolumeItem({
      id: 'input',
      label: intl.string(t.FORM_LABEL_INPUT_VOLUME),
      volume: settings.inputVolume,
      onChange: (inputVolume) => client.voice.setSettings({ inputVolume }),
    }),

    level: isConnected && (
      <MenuControlItem
        id="input-level"
        label={intl.string(t.FORM_LABEL_INPUT_LEVEL)}
        interactive={false}
        control={(_props, ref) => <InputLevel ref={ref} className={styles.level} />}
      />
    ),

    pushToTalk: settings.pushToTalkKeys.length > 0 && (
      <MenuCheckboxItem
        id="input-mode"
        label={intl.string(t.INPUT_MODE_PTT)}
        checked={isPushToTalk}
        action={() => client.voice.setSettings({ inputMode: isPushToTalk ? 'voice-activity' : 'push-to-talk' })}
      />
    ),
  };
};
