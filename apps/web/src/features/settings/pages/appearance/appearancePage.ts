import { t } from '@discord-react/intl';
import { PaintPaletteIcon } from 'discord-mana';
import { ThemePicker } from '@/features/themes';
import { category, custom, page } from '@/features/settings/lib/nodes/define';

const theme = custom({ key: 'theme_setting', Component: ThemePicker });

export const appearancePage = page({
  key: 'appearance_panel',
  title: t.APPEARANCE,
  icon: PaintPaletteIcon,
  items: [category({ key: 'theme_category', items: [theme] })],
});
