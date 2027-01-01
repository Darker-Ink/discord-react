import { intl, t } from '@discord/i18n';
import { MenuItem, SettingsIcon } from 'discord-mana';
import { openSettings } from '@/features/settings';

/** Menus read their children, so it can't be a component. */
export const renderVoiceSettingsItem = () => (
  <MenuItem
    id="voice-video-settings"
    label={intl.string(t.VOICE_AND_VIDEO_SETTINGS)}
    leadingAccessory={{ type: 'icon', icon: SettingsIcon }}
    action={() => openSettings('voice_and_video_panel')}
  />
);
