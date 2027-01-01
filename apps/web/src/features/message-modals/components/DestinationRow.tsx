import clsx from 'clsx';
import { Checkbox, Clickable, FocusRing, useListItem } from 'discord-mana';
import {
  getDestinationId,
  getDestinationName,
  getDestinationPlace,
  type Destination,
} from '@/features/message-modals/lib/destinations';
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

export const DestinationRow = ({ destination, isSelected, isDisabled, problem, onToggle }: DestinationRowProps) => {
  const listItemProps = useListItem(getDestinationId(destination));

  const label = [
    getDestinationName(destination),
    problem ?? getDestinationPlace(destination),
    isSelected && 'selected',
  ];

  return (
    <FocusRing offset={{ right: 4, bottom: 4 }}>
      <Clickable
        {...listItemProps}
        aria-label={label.filter(Boolean).join(', ')}
        aria-selected={isSelected}
        aria-disabled={isDisabled}
        className={clsx(styles.row, { [styles.disabled]: isDisabled })}
        onClick={isDisabled ? undefined : onToggle}
      >
        <div className={styles.identity}>
          <div className={styles.icon}>
            <DestinationIcon destination={destination} />
          </div>

          <DestinationDetails destination={destination} problem={problem} isDisabled={isDisabled} />
        </div>

        <div className={styles.checkbox}>
          <Checkbox displayOnly usageVariant="indicator" checked={isSelected} disabled={isDisabled} />
        </div>
      </Clickable>
    </FocusRing>
  );
};
