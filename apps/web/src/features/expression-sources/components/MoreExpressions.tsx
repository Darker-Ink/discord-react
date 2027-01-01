import clsx from 'clsx';
import { ChevronSmallDownIcon, Clickable, Text } from 'discord-mana';
import { useState, type ReactNode } from 'react';
import { useFittingPopout } from '@/features/expression-sources/hooks/useFittingPopout';
import { ExpressionList } from './ExpressionList';
import styles from './MoreExpressions.module.css';

interface MoreExpressionsProps {
  /** Of the button that shows them. */
  label: string;

  /** Fits the popout in the window again. */
  onResize: () => void;

  children: ReactNode;
}

/** What else is in the server. */
export const MoreExpressions = ({ label, onResize, children }: MoreExpressionsProps) => {
  const [isOpen, setOpen] = useState(false);

  useFittingPopout(onResize, isOpen);

  return (
    <>
      <Clickable className={styles.toggle} aria-expanded={isOpen} onClick={() => setOpen(!isOpen)}>
        <Text variant="body-xs/normal" color="none">
          {label}
        </Text>

        <ChevronSmallDownIcon size="md" color="currentColor" className={clsx(styles.arrow, !isOpen && styles.closed)} />
      </Clickable>

      {isOpen && <ExpressionList>{children}</ExpressionList>}
    </>
  );
};
