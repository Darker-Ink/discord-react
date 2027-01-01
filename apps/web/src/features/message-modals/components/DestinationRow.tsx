import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Checkbox, Clickable, FocusRing, useListItem } from 'discord-mana';
import {
  getDestinationId,
  getDestinationName,
  getDestinationPlace,
  type Destination,
} from '@/features/message-modals/lib/destinations';
import type { DestinationProblem } from '@/features/message-modals/lib/forwardProblem';
import { DestinationDetails } from './DestinationDetails';
import { DestinationIcon } from './DestinationIcon';
import styles from './DestinationRow.module.css';

interface DestinationRowProps {
  destination: Destination;
  isSelected: boolean;
  isDisabled: boolean;

  /** Why it can't be picked. */
  problem?: DestinationProblem;

  /** Where it is in the list, for screen readers. */
  position?: { index: number; count: number };

  onToggle: () => void;
}

export const DestinationRow = ({
  destination,
  isSelected,
  isDisabled,
  problem,
  position,
  onToggle,
}: DestinationRowProps) => {
  const listItemProps = useListItem(getDestinationId(destination));

  const label = [getDestinationName(destination), problem?.text ?? getDestinationPlace(destination)]
    .filter(Boolean)
    .join(', ');

  return (
    <FocusRing offset={{ right: 4, bottom: 4 }}>
      <Clickable
        {...listItemProps}
        aria-label={
          isSelected ? intl.formatToPlainString(t.ITEM_SELECTED_FROM_LIST_A11Y_LABEL, { text: label }) : label
        }
        aria-selected={isSelected}
        aria-disabled={isDisabled}
        aria-posinset={position && position.index + 1}
        aria-setsize={position?.count}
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
