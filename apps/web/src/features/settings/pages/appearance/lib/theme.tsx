import { intl, t } from '@discord/i18n';
import { appearance } from '@discord/settings';
import { AccessibilityPreferencesContext, isThemeLight } from 'discord-mana';
import { useContext } from 'react';
import { CategoryButton } from '@/features/settings/components/common/CategoryButton';
import { category, custom, fieldSet, link, related, toggle } from '@/features/settings/lib/nodes/define';
import { openSettings } from '@/features/settings/lib/openSettings';
import { accountSetting, deviceSetting } from '@/features/settings/lib/values';
import {
  BaseThemePicker,
  ColorThemePicker,
  DeviceThemePicker,
  openColorThemesPanel,
  setFollowsWithOwnThemes,
  setThemeSync,
  useClientTheme,
  useHasOwnDeviceThemes,
  useShownThemes,
} from '@/features/themes';

const getSearchTerms = () => [intl.string(t.THEME)];

const useHasForcedColors = () => useContext(AccessibilityPreferencesContext).forcedColors.enabled;

const sameAsDevice = toggle({
  key: 'appearance_same_as_device_theme',
  title: t.MOBILE_SAME_AS_DEVICE_THEME,
  description: t.MOBILE_SAME_AS_DEVICE_THEME_HELP,
  getSearchTerms,
  useValue: useHasOwnDeviceThemes,
  setValue: setFollowsWithOwnThemes,
});

const deviceThemes = custom({
  key: 'appearance_dual_theme_selector',

  getSearchTerms: () => [
    intl.string(t.THEME),
    intl.string(t.MOBILE_LIGHT_MODE_THEME),
    intl.string(t.MOBILE_DARK_MODE_THEME),
  ],

  useIsShown: useHasOwnDeviceThemes,
  Component: DeviceThemePicker,
});

const defaultThemes = custom({
  key: 'appearance_default_themes',
  getSearchTerms,
  useIsShown: () => !useHasOwnDeviceThemes(),
  Component: BaseThemePicker,
});

const darkSidebar = toggle({
  key: 'appearance_dark_sidebar',
  title: t.USER_SETTINGS_DISPLAY_DARK_SIDEBAR,
  getSearchTerms,

  useIsShown: () => {
    const isLight = isThemeLight(appearance.use('theme'));
    const hasClientTheme = useClientTheme() !== null;
    const hasOwnDeviceThemes = useHasOwnDeviceThemes();

    return isLight && !hasClientTheme && !hasOwnDeviceThemes;
  },

  useIsDisabled: useHasForcedColors,
  ...accountSetting('darkSidebar'),
});

const colorThemes = custom({
  key: 'appearance_client_themes',
  getSearchTerms,

  useIsShown: () => {
    const { isLocked } = useShownThemes();
    const hasOwnDeviceThemes = useHasOwnDeviceThemes();

    return isLocked || !hasOwnDeviceThemes;
  },

  Component: ColorThemePicker,
});

const syncTheme = toggle({
  key: 'appearance_sync_theme',
  title: t.USER_SETTINGS_DISPLAY_SYNC_THEME,
  getSearchTerms,
  useIsDisabled: useHasOwnDeviceThemes,
  ...deviceSetting(appearance, 'syncTheme'),
  setValue: setThemeSync,
});

const syncProfileThemes = toggle({
  key: 'sync_profile_themes',
  title: t.USER_SETTINGS_DISPLAY_SYNC_PROFILE_THEMES,
  ...deviceSetting(appearance, 'syncProfileThemes'),
});

const openContrastSetting = () => openSettings('sync_forced_colors');

export const themeCategory = category({
  key: 'appearance_theme_category',
  title: t.THEME,

  useNotice: () =>
    useHasForcedColors()
      ? {
          type: 'info',
          role: 'none',
          message: intl.format(t.THEME_DISABLED_FOR_CONTRAST_SYNC, { onClick: openContrastSetting }),
        }
      : undefined,

  useTrailing: () => {
    const { isLocked } = useShownThemes();
    const hasForcedColors = useHasForcedColors();
    const hasOwnDeviceThemes = useHasOwnDeviceThemes();

    return hasForcedColors || isLocked || hasOwnDeviceThemes ? undefined : (
      <CategoryButton
        text={intl.string(t.USER_SETTINGS_APPEARANCE_PREVIEW_THEME_TITLE)}
        onClick={openColorThemesPanel}
      />
    );
  },

  items: [
    fieldSet({
      key: 'appearance_theme_fieldset',
      title: t.THEME,
      isTitleHidden: true,
      items: [sameAsDevice, deviceThemes, defaultThemes, darkSidebar, colorThemes],
    }),
    syncTheme,
    syncProfileThemes,
    related({
      key: 'appearance_theme_related_settings',
      items: [
        link({
          key: 'appearance_theme_accessibility_navigator',
          to: 'accessibility_panel',
          description: t.USER_SETTINGS_DISPLAY_THEME_ACCESSIBILITY_NAVIGATOR,
        }),
      ],
    }),
  ],
});
