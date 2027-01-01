import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Clickable, ThemeDarkIcon, ThemeLightIcon, Tooltip } from 'discord-mana';
import styles from './ThemeSwitch.module.css';

const OPTIONS = [
  { isDark: true, label: t.THEME_DARK, Icon: ThemeDarkIcon },
  { isDark: false, label: t.THEME_LIGHT, Icon: ThemeLightIcon },
];

interface ThemeSwitchProps {
  isDark: boolean;
  onChange: (isDark: boolean) => void;
}

export const ThemeSwitch = ({ isDark, onChange }: ThemeSwitchProps) => (
  <div role="list" className={styles.options}>
    {OPTIONS.map((option) => (
      <Tooltip key={intl.string(option.label)} text={intl.string(option.label)}>
        <div role="listitem">
          <Clickable
            aria-label={intl.string(option.label)}
            aria-pressed={option.isDark === isDark}
            className={clsx(styles.option, option.isDark === isDark && styles.selected)}
            onClick={() => onChange(option.isDark)}
          >
            <option.Icon size="custom" width={16} height={16} color="currentColor" />
          </Clickable>
        </div>
      </Tooltip>
    ))}
  </div>
);
