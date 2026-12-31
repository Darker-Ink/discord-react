import clsx from 'clsx';
import { Checkbox, Clickable } from 'discord-mana';
import { getDestinationName, type Destination } from '@/features/message-modals/lib/destinations';
import { DestinationDetails } from './DestinationDetails';
import { DestinationIcon } from './DestinationIcon';
import styles from './DestinationRow.module.css';

interface DestinationRowProps {
  destination: Destination;
  isSelected: boolean;
  isDisabled: boolean;

  /** Why it can't be picked. */
  problem?: string;

  onToggle: () => void;
}

export const DestinationRow = ({ destination, isSelected, isDisabled, problem, onToggle }: DestinationRowProps) => (
  <Clickable
    role="option"
    aria-label={getDestinationName(destination)}
    aria-selected={isSelected}
    aria-disabled={isDisabled}
    className={clsx(styles.row, { [styles.disabled]: isDisabled })}
    onClick={isDisabled ? undefined : onToggle}
  >
    <div className={styles.icon}>
      <DestinationIcon destination={destination} />
    </div>

    <DestinationDetails destination={destination} problem={problem} />
    <Checkbox displayOnly usageVariant="indicator" checked={isSelected} disabled={isDisabled} />
  </Clickable>
);
