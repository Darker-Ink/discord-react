import clsx from 'clsx';
import { ChevronSmallDownIcon, Clickable, Text } from 'discord-mana';
import styles from './InviteSectionHeading.module.css';

interface InviteSectionHeadingProps {
  title: string;
  isOpen: boolean;

  /** Keeps some distance to the section above. */
  isBelowRows: boolean;

  onToggle: () => void;
}

export const InviteSectionHeading = ({ title, isOpen, isBelowRows, onToggle }: InviteSectionHeadingProps) => (
  <Clickable
    className={clsx(styles.heading, { [styles.belowRows]: isBelowRows })}
    aria-expanded={isOpen}
    onClick={onToggle}
  >
    <Text variant="body-sm/medium" color="text-muted">
      {title}
    </Text>

    <ChevronSmallDownIcon
      className={clsx(styles.arrow, { [styles.collapsed]: !isOpen })}
      size="custom"
      color="currentColor"
    />
  </Clickable>
);
