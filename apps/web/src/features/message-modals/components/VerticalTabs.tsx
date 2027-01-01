import type { KeyboardEvent, ReactNode } from 'react';
import styles from './VerticalTabs.module.css';

/** Which one the keys go to. They stop at the ends. */
const STEPS: Partial<Record<string, (index: number, count: number) => number>> = {
  ArrowUp: (index) => Math.max(index - 1, 0),
  ArrowDown: (index, count) => Math.min(index + 1, count - 1),
  Home: () => 0,
  End: (_, count) => count - 1,
};

interface VerticalTabsProps {
  label: string;

  /** Only the selected one should be in the tab order. The arrow keys reach the others. */
  children: ReactNode;
}

export const VerticalTabs = ({ label, children }: VerticalTabsProps) => {
  const moveFocus = (event: KeyboardEvent<HTMLElement>) => {
    const step = STEPS[event.key];

    if (!step) {
      return;
    }

    const tabs = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')];
    const current = tabs.findIndex((tab) => tab === document.activeElement);

    event.preventDefault();
    tabs[step(current, tabs.length)]?.focus();
  };

  return (
    <div className={styles.tabs} role="tablist" aria-label={label} aria-orientation="vertical" onKeyDown={moveFocus}>
      {children}
    </div>
  );
};
