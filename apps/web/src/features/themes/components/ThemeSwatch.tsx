import type { CSSProperties, ReactNode } from 'react';
import clsx from 'clsx';
import { CircleCheckIcon, Clickable, Tooltip, tokens, useListItem } from 'discord-mana';
import styles from './ThemeSwatch.module.css';

interface ThemeSwatchProps {
  id: string;
  name: string;
  background: CSSProperties['background'];
  selected: boolean;
  disabled?: boolean;
  className?: string;
  onSelect: () => void;
  children?: ReactNode;
}

/** A square with a theme's colors to pick it with. */
export const ThemeSwatch = ({
  id,
  name,
  background,
  selected,
  disabled = false,
  className,
  onSelect,
  children,
}: ThemeSwatchProps) => {
  const listItemProps = useListItem(id);

  return (
    <Tooltip text={name}>
      <div className={styles.container}>
        <Clickable
          {...listItemProps}
          role="radio"
          aria-label={name}
          aria-checked={selected}
          aria-disabled={disabled}
          className={clsx(styles.swatch, className, disabled && styles.disabled)}
          style={{ background }}
          onClick={disabled ? undefined : onSelect}
        >
          {children}
        </Clickable>

        {selected && (
          <div className={styles.selection}>
            <CircleCheckIcon
              className={styles.check}
              color={tokens.unsafe_rawColors.BRAND_500.css}
              secondaryColor={tokens.unsafe_rawColors.WHITE.css}
            />
          </div>
        )}
      </div>
    </Tooltip>
  );
};
