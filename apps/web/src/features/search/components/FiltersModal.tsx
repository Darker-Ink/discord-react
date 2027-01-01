import type { SearchPlace } from '@discord/core';
import { useCallback, useMemo } from 'react';
import type { ModalRenderProps } from 'discord-mana';
import { SearchFiltersModal } from '@/features/message-modals/components/SearchFiltersModal';
import type { SearchFilters } from '@/features/message-modals/lib/searchFilters';
import { findPeople } from '@/features/search/lib/findPeople';
import { getSearchableChannels, getSearchName } from '@/features/search/lib/searchableChannels';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { client } from '@/shared/lib/client';

const MAX_PEOPLE = 10;

interface FiltersModalProps extends ModalRenderProps {
  place: SearchPlace;
  filters: SearchFilters;

  /** The rest of the search, which also has to fit. */
  text: string;

  onApply: (filters: SearchFilters) => void;
}

/** The window with the people and channels of a server or DM. */
export const FiltersModal = ({ place, ...props }: FiltersModalProps) => {
  const { channelId } = useCurrentRoute();
  const users = useClientStore('users', (state) => state.users);

  const search = useCallback(
    (query: string) => findPeople(query, { place, channelId: channelId ?? '', limit: MAX_PEOPLE }),
    [place, channelId],
  );

  const getPerson = useCallback((id: string) => users[id], [users]);

  const askServer = (query: string) => {
    if (place.type === 'guild' && query) {
      client.members.find([place.id], query);
    }
  };

  const channels = useMemo(() => {
    return getSearchableChannels(place).map((channel) => ({ ...channel, name: getSearchName(channel) }));
  }, [place]);

  return (
    <SearchFiltersModal
      {...props}
      findPeople={search}
      getPerson={getPerson}
      onSearchPeople={askServer}
      channels={channels}
      isDms={place.type === 'directMessages'}
    />
  );
};
