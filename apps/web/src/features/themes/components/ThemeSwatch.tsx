import clsx from 'clsx';
import { Clickable, Tooltip, useListItem } from 'discord-mana';
import type { CSSProperties, ReactNode } from 'react';
import { SwatchSelection } from '@/shared/components/Swatches';
import styles from './ThemeSwatch.module.css';

interface ThemeSwatchProps {
  id: string;
  name: string;
  background: CSSProperties['background'];
  selected: boolean;
  disabled?: boolean;
  className?: string;
  describedBy?: string;

  /** Also when it's selected. */
  isAlwaysClickable?: boolean;

  onSelect: () => void;
  children?: ReactNode;
}

export const ThemeSwatch = ({
  id,
  name,
  background,
  selected,
  disabled = false,
  className,
  describedBy,
  isAlwaysClickable = false,
  onSelect,
  children,
}: ThemeSwatchProps) => {
  const listItemProps = useListItem(id);
  const isClickable = isAlwaysClickable || !(disabled || selected);

  return (
    <Tooltip text={name}>
      <div className={styles.container}>
        <Clickable
          {...listItemProps}
          role="radio"
          aria-label={name}
          aria-checked={selected}
          aria-disabled={disabled}
          aria-describedby={describedBy}
          className={clsx(styles.swatch, className, !isClickable && styles.selected, disabled && styles.disabled)}
          style={{ background }}
          onClick={isClickable ? onSelect : undefined}
        >
          {children}
        </Clickable>

        {selected && <SwatchSelection />}
      </div>
    </Tooltip>
  );
};
