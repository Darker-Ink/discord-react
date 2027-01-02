import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { accessibility } from '@discord/settings';
import { helpArticle } from '@/shared/lib/helpArticle';
import { category, link, related, select, slider, toggle } from '@/features/settings/lib/nodes/define';
import { deviceSetting } from '@/features/settings/lib/values';

const SATURATION_LEVELS = Array.from({ length: 21 }, (_, index) => index / 20);

const toPercent = (value: number) => Math.round(value * 100);

const saturation = deviceSetting(accessibility, 'saturation');

const saturationLevel = slider({
  key: 'saturation',
  title: t.ACCESSIBILITY_SETTINGS_SATURATION_TITLE,
  description: t.ACCESSIBILITY_SETTINGS_SATURATION_SUBTITLE,
  min: 0,
  max: 1,
  marks: SATURATION_LEVELS,
  snapsToMarks: true,
  formatMark: (value) => (toPercent(value) % 10 === 0 ? `${toPercent(value)}%` : undefined),
  useValue: saturation.useValue,
  onChange: saturation.setValue,
});

const desaturateUserColors = toggle({
  key: 'desaturate_custom_colors',
  title: t.ACCESSIBILITY_SETTINGS_DESATURATE_CUSTOM_COLORS_TITLE,
  description: t.ACCESSIBILITY_SETTINGS_DESATURATE_CUSTOM_COLORS_DESCRIPTION,
  ...deviceSetting(accessibility, 'desaturateUserColors'),
});

export const highContrast = toggle({
  key: 'high_contrast_mode',
  title: t.ACCESSIBILITY_HIGH_CONTRAST_MODE_ENABLE,
  description: t.ACCESSIBILITY_HIGH_CONTRAST_MODE_DESCRIPTION,
  ...deviceSetting(accessibility, 'highContrast'),
});

const syncForcedColors = toggle({
  key: 'sync_forced_colors',
  title: t.ACCESSIBILITY_SETTINGS_SYNC_FORCED_COLORS_LABEL,

  useDescription: () =>
    intl.format(t.ACCESSIBILITY_SETTINGS_SYNC_FORCED_COLORS_DESCRIPTION, {
      learnMoreLink: helpArticle(HelpArticle.ForcedColors),
    }),

  // Only Windows has contrast themes.
  useIsShown: () => navigator.userAgent.includes('Windows'),
  ...deviceSetting(accessibility, 'syncForcedColors'),
});

const roleStyle = select({
  key: 'role_style',
  title: t.ACCESSIBILITY_SETTINGS_ROLE_STYLE_TITLE,
  description: t.ACCESSIBILITY_SETTINGS_ROLE_STYLE_SUBTITLE,
  ...deviceSetting(accessibility, 'roleStyle'),

  useOptions: () => [
    {
      id: 'username',
      value: 'username',
      label: intl.string(t.ACCESSIBILITY_SETTINGS_ROLE_STYLE_SELECT_USERNAME_LABEL),
    },
    { id: 'dot', value: 'dot', label: intl.string(t.ACCESSIBILITY_SETTINGS_ROLE_STYLE_SELECT_DOT_LABEL) },
    { id: 'hidden', value: 'hidden', label: intl.string(t.ACCESSIBILITY_SETTINGS_ROLE_STYLE_HIDDEN_LABEL) },
  ],
});

const officialMessageStyle = select({
  key: 'official_message_style',
  title: t.ACCESSIBILITY_SETTINGS_OFFICIAL_MESSAGE_STYLE_TITLE,
  description: t.ACCESSIBILITY_SETTINGS_OFFICIAL_MESSAGE_STYLE_SUBTITLE,
  ...deviceSetting(accessibility, 'officialMessageStyle'),

  useOptions: () => [
    {
      id: 'default',
      value: 'default',
      label: intl.string(t.ACCESSIBILITY_SETTINGS_OFFICIAL_MESSAGE_STYLE_DEFAULT_LABEL),
    },
    {
      id: 'no_text_color',
      value: 'no_text_color',
      label: intl.string(t.ACCESSIBILITY_SETTINGS_OFFICIAL_MESSAGE_STYLE_NO_TEXT_COLOR_LABEL),
    },
    {
      id: 'no_gradient',
      value: 'no_gradient',
      label: intl.string(t.ACCESSIBILITY_SETTINGS_OFFICIAL_MESSAGE_STYLE_NO_GRADIENT_LABEL),
    },
    {
      id: 'hidden',
      value: 'hidden',
      label: intl.string(t.ACCESSIBILITY_SETTINGS_OFFICIAL_MESSAGE_STYLE_HIDDEN_LABEL),
    },
  ],
});

export const switchIcons = toggle({
  key: 'enable_switch_icons',
  title: t.ACCESSIBILITY_SWITCH_ICONS_ENABLE,
  description: t.ACCESSIBILITY_SWITCH_ICONS_DESCRIPTION,
  hasIcon: true,
  ...deviceSetting(accessibility, 'switchIcons'),
});

export const colorCategory = category({
  key: 'color_and_contrast_category',
  title: t.ACCESSIBILITY_COLOR_AND_CONTRAST,
  items: [
    saturationLevel,
    desaturateUserColors,
    highContrast,
    syncForcedColors,
    roleStyle,
    officialMessageStyle,
    switchIcons,
    related({
      key: 'color_and_contrast_related_settings',
      items: [
        link({
          key: 'accessibility_to_display_navigator',
          to: 'appearance_panel',
          description: t.USER_SETTINGS_ACCESSIBILITY_DISPLAY_NAVIGATOR,
        }),
      ],
    }),
  ],
});
