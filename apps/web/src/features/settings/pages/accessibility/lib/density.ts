import { UIDensity } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { accessibility, MESSAGE_GROUP_SPACINGS, ZOOM_LEVELS, type MessageGroupSpacing } from '@discord-react/settings';
import { category, radio, slider } from '@/features/settings/lib/nodes/define';
import { accountSetting, deviceSetting } from '@/features/settings/lib/values';
import { useMessageGroupSpacing } from '@/shared/hooks/useMessageGroupSpacing';
import { formatPixels } from './formatPixels';

const isCompact = accountSetting('messageDisplayCompact');
const zoom = deviceSetting(accessibility, 'zoom');

const uiDensity = radio({
  key: 'appearance_ui_density',
  title: t.USER_SETTINGS_APPEARANCE_SPACING_TITLE,
  description: t.USER_SETTINGS_APPEARANCE_SPACING_DESCRIPTION,
  ...accountSetting('uiDensity'),

  useOptions: () => [
    {
      name: intl.string(t.USER_SETTINGS_APPEARANCE_CHANNEL_LIST_LAYOUT_COMPACT),
      value: UIDensity.UI_DENSITY_COMPACT,
    },
    { name: intl.string(t.DEFAULT), value: UIDensity.UI_DENSITY_DEFAULT },
    { name: intl.string(t.USER_SETTINGS_APPEARANCE_CHANNEL_LIST_LAYOUT_SPACIOUS), value: UIDensity.UI_DENSITY_COZY },
  ],
});

const messageDisplay = radio<'cozy' | 'compact'>({
  key: 'appearance_message_display_mode',
  title: t.USER_SETTINGS_APPEARANCE_MESSAGE_DISPLAY_TITLE,
  description: t.USER_SETTINGS_APPEARANCE_MESSAGE_DISPLAY_DESCRIPTION,
  getSearchTerms: () => [intl.string(t.MESSAGE_DISPLAY_MODE_LABEL)],
  useValue: () => (isCompact.useValue() ? 'compact' : 'cozy'),

  setValue: (value) => {
    isCompact.setValue(value === 'compact');

    // Each has its own default.
    accessibility.reset('messageGroupSpacing');
  },

  useOptions: () => [
    { name: intl.string(t.USER_SETTINGS_APPEARANCE_MESSAGE_DISPLAY_DEFAULT), value: 'cozy' },
    { name: intl.string(t.USER_SETTINGS_APPEARANCE_MESSAGE_DISPLAY_COMPACT), value: 'compact' },
  ],
});

const groupSpacing = slider({
  key: 'appearance_message_group_spacing',
  title: t.ACCESSIBILITY_MESSAGE_GROUP_SPACING,
  description: t.USER_SETTINGS_APPEARANCE_MESSAGE_GROUP_SPACING_DESCRIPTION,
  min: MESSAGE_GROUP_SPACINGS[0],
  max: MESSAGE_GROUP_SPACINGS.at(-1)!,
  marks: [...MESSAGE_GROUP_SPACINGS],
  snapsToMarks: true,
  formatMark: formatPixels,
  formatValue: formatPixels,
  useDefaultMark: () => (isCompact.useValue() ? 0 : 16),
  useValue: useMessageGroupSpacing,
  onChange: (value) => accessibility.set('messageGroupSpacing', value as MessageGroupSpacing),
});

const getModifierKey = () => (window.desktop?.platform === 'darwin' ? '⌘' : 'Ctrl');

const zoomLevel = slider({
  key: 'appearance_zoom',
  title: t.ACCESSIBILITY_ZOOM_LEVEL_LABEL,
  useDescription: () => intl.format(t.ACCESSIBILITY_ZOOM_LEVEL_DESCRIPTION, { modKey: getModifierKey() }),
  getSearchTerms: () => [intl.string(t.USER_SETTINGS_APPEARANCE_ZOOM_DESCRIPTION)],

  // Browsers have their own zoom.
  useIsShown: () => window.desktop !== undefined,
  min: ZOOM_LEVELS[0],
  max: ZOOM_LEVELS.at(-1)!,
  marks: [...ZOOM_LEVELS],
  snapsToMarks: true,
  formatValue: (value) => `${value.toFixed(0)}%`,
  useDefaultMark: () => accessibility.settings.zoom.default,
  useValue: zoom.useValue,
  setValue: (value) => zoom.setValue(value as (typeof ZOOM_LEVELS)[number]),
});

export const densityCategory = category({
  key: 'visual_density_category',
  title: t.ACCESSIBILITY_VISUAL_DENSITY,
  items: [uiDensity, messageDisplay, groupSpacing, zoomLevel],
});
