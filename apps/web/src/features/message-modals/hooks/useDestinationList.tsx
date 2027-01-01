import { useId, type ReactElement } from 'react';
import { getListContainerProps, type ModalBodyListProps } from 'discord-mana';
import { NoDestinations } from '@/features/message-modals/components/NoDestinations';
import type { Destination } from '@/features/message-modals/lib/destinations';
import { useScrollerListNavigator } from '@/shared/hooks/useScrollerListNavigator';

const ROW_HEIGHT = 48;
const EMPTY_HEIGHT = 72;

interface DestinationListOptions {
  destinations: Destination[];

  /** Shown when there are none. The list stays empty without it. */
  emptyText?: string;

  renderDestination: (destination: Destination, position: { index: number; count: number }) => ReactElement;
}

/** The `listProps` for a modal with destinations to pick from. Put the `navigator` around the modal. */
export const useDestinationList = ({ destinations, emptyText, renderDestination }: DestinationListOptions) => {
  const { navigator, setList } = useScrollerListNavigator(useId());
  const isEmpty = emptyText !== undefined && destinations.length === 0;

  const listProps: ModalBodyListProps = {
    ...getListContainerProps(navigator),
    ref: setList,
    sections: [isEmpty ? 1 : destinations.length],
    sectionHeight: 0,
    rowHeight: isEmpty ? EMPTY_HEIGHT : ROW_HEIGHT,

    renderRow: ({ row }) => {
      return isEmpty ? (
        <NoDestinations key="empty">{emptyText}</NoDestinations>
      ) : (
        destinations[row] && renderDestination(destinations[row], { index: row, count: destinations.length })
      );
    },
  };

  return { navigator, listProps };
};
