import { intl, t } from '@discord/i18n';
import { Field } from 'discord-mana';
import { KeybindRecorder } from '@/features/keybinds';
import { openSettings } from '@/features/settings/lib/openSettings';
import { voiceSetting } from '@/features/settings/pages/voice-and-video/lib/voiceSetting';
import styles from './PushToTalkKey.module.css';

const keys = voiceSetting('pushToTalkKeys');

export const PushToTalkKey = () => (
  <Field
    label={intl.string(t.USER_SETTINGS_INPUT_MODE_PTT_KEYBIND_LABEL)}
    description={intl.format(t.USER_SETTINGS_VOICE_ADD_MULTIPLE, {
      onClick: () => openSettings('system_custom_keybinds_category'),
    })}
    layout="horizontal-responsive"
  >
    <div className={styles.recorder}>
      <KeybindRecorder shortcut={keys.useValue()} onChange={keys.setValue} />
    </div>
  </Field>
);
