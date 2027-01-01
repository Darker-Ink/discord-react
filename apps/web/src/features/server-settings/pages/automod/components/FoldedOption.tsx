import { ChevronSmallDownIcon, ChevronSmallUpIcon, Clickable, Heading } from 'discord-mana';
import { useState, type ReactNode } from 'react';
import { Collapse } from '@/features/server-settings/components/Collapse';
import styles from './FoldedOption.module.css';

interface FoldedOptionProps {
  title: string;

  /** When something is set up in it already. */
  startsOpen: boolean;

  children: ReactNode;
}

/** A part of a step that most rules don't need. */
export const FoldedOption = ({ title, startsOpen, children }: FoldedOptionProps) => {
  const [isOpen, setIsOpen] = useState(startsOpen);
  const Arrow = isOpen ? ChevronSmallUpIcon : ChevronSmallDownIcon;

  return (
    <div className={styles.option}>
      <Clickable className={styles.header} aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        <Heading variant="body-sm/medium">{title}</Heading>
        <Arrow className={styles.arrow} color="currentColor" />
      </Clickable>

      <Collapse isExpanded={isOpen}>
        <div className={styles.content}>{children}</div>
      </Collapse>
    </div>
  );
};
