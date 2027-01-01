import { t } from '@discord/i18n';
import { PaintPaletteIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';
import { appIconCategory } from './lib/appIcon';
import { themeCategory } from './lib/theme';

export const appearancePage = page({
  key: 'appearance_panel',
  title: t.APPEARANCE,
  icon: PaintPaletteIcon,
  items: [themeCategory, appIconCategory],
});
