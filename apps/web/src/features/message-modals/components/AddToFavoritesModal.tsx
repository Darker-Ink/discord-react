import { ListNavigatorProvider, SearchBar, type ModalRenderProps } from 'discord-mana';
import { useDestinationList } from '@/features/message-modals/hooks/useDestinationList';
import { useDestinations } from '@/features/message-modals/hooks/useDestinations';
import { getDestinationId, type Destination } from '@/features/message-modals/lib/destinations';
import { getDestinationChannelId } from '@/features/message-modals/lib/forward';
import { FormModal } from '@/features/modals';
import { DestinationRow } from './DestinationRow';

const MAX_AT_ONCE = 20;

interface AddToFavoritesModalProps extends ModalRenderProps {
  /** Channels and DMs that aren't favorites yet, in the order to show them. */
  destinations: Destination[];

  onAdd: (channelIds: string[]) => unknown;
}

export const AddToFavoritesModal = ({ destinations, onAdd, ...props }: AddToFavoritesModalProps) => {
  const { searchProps, matches, selected, isSelected, isFull, toggle } = useDestinations({
    destinations,
    limit: MAX_AT_ONCE,
  });

  const { navigator, listProps } = useDestinationList({
    destinations: matches,
    emptyText:
      'We searched far and wide. Unfortunately, no results were found. Join a server or start a DM to add your first Favorite.',

    renderDestination: (destination) => (
      <DestinationRow
        key={getDestinationId(destination)}
        destination={destination}
        isSelected={isSelected(destination)}
        isDisabled={isFull && !isSelected(destination)}
        onToggle={() => toggle(destination)}
      />
    ),
  });

  const add = async () => onAdd(await Promise.all(selected.map(getDestinationChannelId)));

  return (
    <ListNavigatorProvider navigator={navigator}>
      <FormModal
        {...props}
        title="Add to Favorites"
        cancelText={null}
        submitText={selected.length > 1 ? `Add to Favorites (${selected.length})` : 'Add to Favorites'}
        canSubmit={selected.length > 0}
        onSubmit={add}
        input={<SearchBar {...searchProps} />}
        listProps={listProps}
      />
    </ListNavigatorProvider>
  );
};
