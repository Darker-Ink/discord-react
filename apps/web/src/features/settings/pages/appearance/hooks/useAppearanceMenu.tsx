import { intl, t } from '@discord/i18n';
import { MenuGroup } from 'discord-mana';
import { useToggleItem } from '@/features/settings/lib/nodes/menuItems';
import { markdownPreview } from '@/features/settings/pages/appearance/lib/chatBox';
import { streamerModeSwitch } from '@/features/settings/pages/appearance/lib/streamerMode';
import { useThemeItems } from '@/features/themes';

export const useAppearanceMenu = () => [
  <MenuGroup key="themes">{useThemeItems()}</MenuGroup>,

  <MenuGroup key="chat-box" label={intl.string(t.USER_SETTINGS_DISPLAY_CHAT_BOX)}>
    {useToggleItem(markdownPreview, intl.string(t.PREVIEW_MARKDOWN))}
  </MenuGroup>,

  <MenuGroup key="streamer-mode">{useToggleItem(streamerModeSwitch)}</MenuGroup>,
];
