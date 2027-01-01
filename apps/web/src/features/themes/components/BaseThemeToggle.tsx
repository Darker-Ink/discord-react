import { intl, t } from '@discord-react/intl';
import type { SavedCustomTheme } from '@discord-react/settings';
import clsx from 'clsx';
import { Clickable, ThemeDarkIcon, ThemeLightIcon, Tooltip } from 'discord-mana';
import styles from './BaseThemeToggle.module.css';

interface BaseThemeToggleProps {
  value: SavedCustomTheme['theme'];
  onChange: (value: SavedCustomTheme['theme']) => void;
}

const OPTIONS = [
  { value: 'darker', label: t.CUSTOM_THEME_DARK_MODE, Icon: ThemeDarkIcon },
  { value: 'light', label: t.CUSTOM_THEME_LIGHT_MODE, Icon: ThemeLightIcon },
] as const;

export const BaseThemeToggle = ({ value, onChange }: BaseThemeToggleProps) => (
  <div className={styles.toggle}>
    {OPTIONS.map(({ value: option, label, Icon }) => (
      <Tooltip key={option} text={intl.string(label)}>
        <Clickable
          role="button"
          aria-label={intl.string(label)}
          aria-pressed={option === value}
          className={clsx(styles.option, option === value && styles.selected)}
          onClick={() => onChange(option)}
        >
          <Icon size="xs" color="currentColor" />
        </Clickable>
      </Tooltip>
    ))}
  </div>
);
