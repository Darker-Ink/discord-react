import { MenuItem, SettingsIcon } from 'discord-mana';
import { openSettings } from '@/features/settings';

/** Opens the settings for voice and video. */
export const renderSettingsItem = (id: string, label: string) => (
  <MenuItem
    id={id}
    label={label}
    trailingIndicator={{ type: 'icon', icon: SettingsIcon }}
    action={() => openSettings('voice_and_video_panel')}
  />
);
