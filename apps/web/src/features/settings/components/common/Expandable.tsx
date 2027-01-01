import { clsx } from 'clsx';
import {
  ChevronLargeUpIcon,
  Disclosure,
  DisclosurePanel,
  DisclosureTrigger,
  FocusRing,
  Stack,
  tokens,
} from 'discord-mana';
import { useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { SettingRow } from './SettingRow';
import styles from './Expandable.module.css';

interface ExpandableProps {
  title: string;

  /** Only while it's closed. */
  description?: ReactNode;

  isExpanded: boolean;
  isAnimated?: boolean;
  onExpandedChange: (isExpanded: boolean) => void;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** A row that opens what's under it. */
export const Expandable = ({
  title,
  description,
  isExpanded,
  isAnimated = true,
  onExpandedChange,
  children,
  ref,
}: ExpandableProps) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [rowHeight, setRowHeight] = useState<number>();

  // The row stays as high as it was without its description.
  useLayoutEffect(() => {
    setRowHeight((height) => height ?? rowRef.current?.clientHeight);
  }, []);

  return (
    <Disclosure ref={ref} isExpanded={isExpanded} onExpandedChange={onExpandedChange}>
      <SettingRow
        ref={rowRef}
        style={{ minHeight: rowHeight }}
        title={title}
        aria-label={title}
        description={isExpanded && rowHeight !== undefined ? undefined : description}
        trailing={
          <FocusRing>
            <DisclosureTrigger className={styles.trigger}>
              <ChevronLargeUpIcon
                className={clsx(styles.icon, !isExpanded && styles.closed)}
                color={tokens.colors.ICON_STRONG}
              />
            </DisclosureTrigger>
          </FocusRing>
        }
        onClick={() => onExpandedChange(!isExpanded)}
      />

      <DisclosurePanel className={clsx(styles.panel, isAnimated && styles.animated)}>
        <Stack gap={16} padding={{ top: 16 }}>
          {children}
        </Stack>
      </DisclosurePanel>
    </Disclosure>
  );
};
