import { t } from '@discord/i18n';
import { PaintPaletteIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';
import { useAppearanceMenu } from './hooks/useAppearanceMenu';
import { appIconCategory } from './lib/appIcon';
import { chatBoxCategory } from './lib/chatBox';
import { messagesCategory } from './lib/messages';
import { searchCategory } from './lib/search';
import { streamerModeCategory } from './lib/streamerMode';
import { themeCategory } from './lib/theme';
import { typingIndicatorCategory } from './lib/typingIndicator';

export const appearancePage = page({
  key: 'appearance_panel',
  title: t.APPEARANCE,
  icon: PaintPaletteIcon,
  useMenu: useAppearanceMenu,
  items: [
    themeCategory,
    appIconCategory,
    messagesCategory,
    chatBoxCategory,
    typingIndicatorCategory,
    searchCategory,
    streamerModeCategory,
  ],
});
