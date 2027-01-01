import clsx from 'clsx';
import { Clickable, FiltersHorizontalIcon, Popout, Text, Tooltip } from 'discord-mana';
import { useRef, type ReactNode } from 'react';
import styles from './HeaderCell.module.css';

interface HeaderCellProps {
  label: string;

  /** Opens when the cell is clicked. */
  renderMenu?: (onClose: () => void) => ReactNode;

  isFiltered?: boolean;
  isSorted?: boolean;
  tooltip?: string;
  className?: string;
}

const getColor = (isFiltered: boolean, isSorted: boolean) => {
  if (isSorted) {
    return 'text-brand';
  }

  return isFiltered ? 'text-strong' : 'text-default';
};

export const HeaderCell = ({
  label,
  renderMenu,
  isFiltered = false,
  isSorted = false,
  tooltip,
  className,
}: HeaderCellProps) => {
  const cellRef = useRef<HTMLDivElement>(null);

  const text = (
    <Text variant="body-sm/medium" color={getColor(isFiltered, isSorted)}>
      {label}
    </Text>
  );

  if (!renderMenu) {
    return (
      <th className={clsx(styles.cell, className)}>
        <div className={styles.content}>{text}</div>
      </th>
    );
  }

  return (
    <th className={clsx(styles.cell, className)}>
      <Popout
        targetElementRef={cellRef}
        animation={Popout.Animation.FADE}
        position="bottom"
        align="left"
        spacing={4}
        renderPopout={({ closePopout }) => renderMenu(closePopout)}
      >
        {(props) => (
          <Tooltip shouldShow={tooltip !== undefined} text={tooltip} position="top" align="left">
            <Clickable
              {...props}
              innerRef={cellRef}
              className={clsx(styles.content, styles.filter)}
              aria-label={tooltip}
            >
              {text}

              <div className={styles.icon}>
                <FiltersHorizontalIcon
                  size="custom"
                  width={16}
                  height={16}
                  color={isFiltered ? 'var(--control-brand-foreground)' : 'var(--text-muted)'}
                />
              </div>
            </Clickable>
          </Tooltip>
        )}
      </Popout>
    </th>
  );
};
