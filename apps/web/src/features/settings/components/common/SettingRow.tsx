import { clsx } from 'clsx';
import { Badge, ClickableContainer, Heading, Text, type BadgeType } from 'discord-mana';
import type { CSSProperties, ReactNode, Ref } from 'react';
import styles from './SettingRow.module.css';

interface SettingRowProps {
  title: ReactNode;
  description?: ReactNode;
  badge?: BadgeType;
  leading?: ReactNode;
  trailing?: ReactNode;
  role?: string;
  style?: CSSProperties;
  onClick?: () => void;
  'aria-label'?: string;
  ref?: Ref<HTMLDivElement>;
}

const isEmpty = (content: ReactNode) => content === undefined || content === null || content === false;

/** A title and a description, with something at either end. The whole row can be a button. */
export const SettingRow = ({
  title,
  description,
  badge,
  leading,
  trailing,
  role,
  style,
  onClick,
  'aria-label': ariaLabel,
  ref,
}: SettingRowProps) => {
  const row = (
    <div ref={ref} className={clsx(styles.row, onClick && styles.clickable)} style={style}>
      {!isEmpty(leading) && <div className={styles.leading}>{leading}</div>}

      <div className={styles.content}>
        <div className={styles.title}>
          <Heading variant="heading-sm/medium" color="text-strong">
            {title}
          </Heading>

          {badge && <Badge type={badge} variant="primary" />}
        </div>

        {!isEmpty(description) && (
          <Text variant="body-sm/normal" color="text-subtle">
            {description}
          </Text>
        )}
      </div>

      {!isEmpty(trailing) && <div className={styles.trailing}>{trailing}</div>}
    </div>
  );

  if (!onClick) {
    return row;
  }

  return (
    <ClickableContainer aria-label={ariaLabel} buttonProps={role ? { role } : undefined} onClick={onClick}>
      {row}
    </ClickableContainer>
  );
};
