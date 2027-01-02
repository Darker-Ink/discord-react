import { intl, t } from '@discord/i18n';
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

  /** Only lists where they were lately before they search. */
  onlySuggestsRecent?: boolean;

  onAdd: (channelIds: string[]) => unknown;
}

export const AddToFavoritesModal = ({
  destinations,
  onlySuggestsRecent = false,
  onAdd,
  ...props
}: AddToFavoritesModalProps) => {
  const { searchProps, matches, selected, isSelected, isFull, toggle } = useDestinations({
    destinations,
    onlySuggestsRecent,
    limit: MAX_AT_ONCE,
  });

  const { navigator, listProps } = useDestinationList({
    destinations: matches,
    emptyText: intl.string(t.FAVORITES_GUILD_ADD_MODAL_NO_RESULTS),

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
        title={intl.string(t.FAVORITES_GUILD_ADD_MODAL_TITLE)}
        cancelText={null}
        submitText={
          selected.length > 1
            ? intl.formatToPlainString(t.FAVORITES_GUILD_ADD_MODAL_ADD_SEPARATELY, { count: selected.length })
            : intl.string(t.FAVORITES_GUILD_ADD_MODAL_ADD)
        }
        canSubmit={selected.length > 0}
        onSubmit={add}
        input={<SearchBar {...searchProps} />}
        listProps={listProps}
      />
    </ListNavigatorProvider>
  );
};
