import {
  ChevronSmallDownIcon,
  ChevronSmallRightIcon,
  Disclosure,
  DisclosurePanel,
  DisclosureTrigger,
  FocusRing,
  Heading,
  tokens,
} from 'discord-mana';
import { useState, type ReactNode } from 'react';
import styles from './AppSection.module.css';

interface AppSectionProps {
  title: string;

  /** Only while it's closed. */
  summary?: ReactNode;

  children: ReactNode;
}

export const AppSection = ({ title, summary, children }: AppSectionProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const Chevron = isOpen ? ChevronSmallDownIcon : ChevronSmallRightIcon;

  return (
    <Disclosure className={styles.section} isExpanded={isOpen} onExpandedChange={setIsOpen}>
      <FocusRing>
        <DisclosureTrigger className={styles.header}>
          <Heading variant="heading-xs/medium" color="text-strong">
            {title}
          </Heading>

          <Chevron size="md" color={tokens.colors.INTERACTIVE_TEXT_DEFAULT} />
        </DisclosureTrigger>
      </FocusRing>

      {!isOpen && summary}

      <DisclosurePanel className={styles.panel}>
        <div className={styles.content}>{children}</div>
      </DisclosurePanel>
    </Disclosure>
  );
};
