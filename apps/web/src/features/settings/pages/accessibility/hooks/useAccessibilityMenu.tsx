import { intl, t } from '@discord/i18n';
import { accessibility } from '@discord/settings';
import { MenuControlItem, MenuGroup, MenuItem, MenuRadioItem, MenuSliderControl } from 'discord-mana';
import { useRadioGroup, useToggleItem } from '@/features/settings/lib/nodes/menuItems';
import { highContrast, switchIcons } from '@/features/settings/pages/accessibility/lib/color';
import { messageDisplay, uiDensity } from '@/features/settings/pages/accessibility/lib/density';
import { reducedMotion } from '@/features/settings/pages/accessibility/lib/motion';
import { displayNameStyles } from '@/features/settings/pages/accessibility/lib/text';

const ROLE_STYLES = [
  { value: 'username', label: t.ACCESSIBILITY_SETTINGS_ROLE_STYLE_USERNAME_LABEL },
  { value: 'dot', label: t.ACCESSIBILITY_SETTINGS_ROLE_STYLE_DOT_LABEL },
  { value: 'hidden', label: t.ACCESSIBILITY_SETTINGS_ROLE_STYLE_HIDDEN_LABEL },
] as const;

const useSaturationItem = () => {
  const saturation = accessibility.use('saturation');
  const label = intl.string(t.ACCESSIBILITY_SETTINGS_SATURATION_TITLE);

  return (
    <MenuControlItem
      id="saturation"
      label={label}
      control={(props, ref) => (
        <MenuSliderControl
          {...props}
          ref={ref}
          value={saturation * 100}
          onChange={(value) => accessibility.set('saturation', value / 100)}
          aria-label={label}
        />
      )}
    />
  );
};

const useRoleStyleItem = () => {
  const roleStyle = accessibility.use('roleStyle');

  return (
    <MenuItem id="role-colors" label={intl.string(t.ACCESSIBILITY_SETTINGS_ROLE_STYLE_TITLE)}>
      {ROLE_STYLES.map(({ value, label }) => (
        <MenuRadioItem
          key={value}
          id={value}
          group="role-colors"
          label={intl.string(label)}
          checked={roleStyle === value}
          action={() => accessibility.set('roleStyle', value)}
        />
      ))}
    </MenuItem>
  );
};

export const useAccessibilityMenu = () => [
  <MenuGroup key="reduced-motion">{useToggleItem(reducedMotion)}</MenuGroup>,
  <MenuGroup key="high-contrast">{useToggleItem(highContrast)}</MenuGroup>,
  <MenuGroup key="saturation">{useSaturationItem()}</MenuGroup>,
  useRadioGroup(uiDensity),
  useRadioGroup(messageDisplay),
  <MenuGroup key="role-colors">{useRoleStyleItem()}</MenuGroup>,
  <MenuGroup key="display-name-styles">{useToggleItem(displayNameStyles)}</MenuGroup>,
  <MenuGroup key="switch-icons">{useToggleItem(switchIcons)}</MenuGroup>,
];
