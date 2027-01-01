import { intl, t } from '@discord-react/intl';
import { accessibility, FONT_SIZES } from '@discord-react/settings';
import { category, slider, toggle } from '@/features/settings/lib/nodes/define';
import { deviceSetting } from '@/features/settings/lib/values';
import { notBuiltYet } from '@/shared/lib/notBuiltYet';
import { formatPixels } from './formatPixels';

const fontSize = deviceSetting(accessibility, 'fontSize');

const textSize = slider({
  key: 'appearance_font_scaling',
  title: t.ACCESSIBILITY_CHAT_TEXT_SIZE_LABEL,
  description: t.ACCESSIBILITY_CHAT_TEXT_SIZE_DESCRIPTION,
  min: FONT_SIZES[0],
  max: FONT_SIZES.at(-1)!,
  marks: [...FONT_SIZES],
  snapsToMarks: true,
  formatMark: formatPixels,
  formatValue: formatPixels,
  useDefaultMark: () => accessibility.settings.fontSize.default,
  useValue: fontSize.useValue,
  onChange: (value) => fontSize.setValue(value as (typeof FONT_SIZES)[number]),
});

const underlineLinks = toggle({
  key: 'underline_links',
  title: t.ACCESSIBILITY_SETTINGS_ALWAYS_SHOW_LINK_DECORATIONS_LABEL,
  description: t.ACCESSIBILITY_SETTINGS_ALWAYS_SHOW_LINK_DECORATIONS_DESCRIPTION,
  ...deviceSetting(accessibility, 'alwaysUnderlineLinks'),
});

const displayNameStyles = toggle({
  key: 'display_name_styles',
  title: t.DISPLAY_NAME_STYLES_SETTING_TITLE,
  useDescription: () => intl.format(t.DISPLAY_NAME_STYLES_SETTING_SUBTITLE, { onClickOpenModal: notBuiltYet }),
  ...deviceSetting(accessibility, 'displayNameStyles'),
});

export const textCategory = category({
  key: 'text_readability_category',
  title: t.ACCESSIBILITY_TEXT_READABILITY,
  items: [textSize, underlineLinks, displayNameStyles],
});
