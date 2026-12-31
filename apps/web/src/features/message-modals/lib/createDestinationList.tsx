import type { ReactElement } from 'react';
import { Text, type ModalBodyListProps } from 'discord-mana';
import styles from './createDestinationList.module.css';
import type { Destination } from './destinations';

const ROW_HEIGHT = 48;
const EMPTY_HEIGHT = 72;

interface DestinationListOptions {
  destinations: Destination[];

  /** Shown when there are none. */
  emptyText: string;

  /** Names the list for screen readers. */
  label: string;

  renderDestination: (destination: Destination) => ReactElement;
}

/** The `listProps` for a modal with destinations to pick from. */
export const createDestinationList = ({
  destinations,
  emptyText,
  label,
  renderDestination,
}: DestinationListOptions): ModalBodyListProps => {
  const isEmpty = destinations.length === 0;

  return {
    sections: [isEmpty ? 1 : destinations.length],
    sectionHeight: 0,
    rowHeight: isEmpty ? EMPTY_HEIGHT : ROW_HEIGHT,
    innerAriaMultiselectable: true,
    innerAriaLabel: label,

    renderRow: ({ row }) =>
      isEmpty ? (
        <Text key="empty" className={styles.empty} variant="body-md/normal" color="text-muted">
          {emptyText}
        </Text>
      ) : (
        renderDestination(destinations[row])
      ),
  };
};
