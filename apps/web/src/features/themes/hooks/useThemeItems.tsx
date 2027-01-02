import { getText, intl, t } from '@discord/i18n';
import { appearance } from '@discord/settings';
import { AccessibilityPreferencesContext, MenuRadioItem } from 'discord-mana';
import { useContext } from 'react';
import { applyBaseTheme } from '@/features/themes/lib/clientTheme';
import { followDevice } from '@/features/themes/lib/deviceTheme';
import { useShownThemes } from './useShownThemes';

const GROUP = 'themes';

/** The default themes for a menu. */
export const useThemeItems = () => {
  const { baseTheme, isSystemTheme } = useShownThemes();
  const isDisabled = useContext(AccessibilityPreferencesContext).forcedColors.enabled;

  return [
    ...appearance.settings.theme.options.map(({ value, label }) => (
      <MenuRadioItem
        key={value}
        id={value}
        group={GROUP}
        label={getText(label)}
        disabled={isDisabled}
        checked={baseTheme === value}
        action={() => applyBaseTheme(value)}
      />
    )),

    <MenuRadioItem
      key="system"
      id="system"
      group={GROUP}
      label={intl.string(t.THEME_SYSTEM)}
      disabled={isDisabled}
      checked={isSystemTheme}
      action={followDevice}
    />,
  ];
};
