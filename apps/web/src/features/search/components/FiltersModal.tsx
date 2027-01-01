import type { SearchPlace } from '@discord/core';
import { useMemo } from 'react';
import type { ModalRenderProps } from 'discord-mana';
import { SearchFiltersModal } from '@/features/message-modals/components/SearchFiltersModal';
import type { SearchFilters } from '@/features/message-modals/lib/searchFilters';
import { findPeople } from '@/features/search/lib/findPeople';
import { getSearchableChannels, getSearchName } from '@/features/search/lib/searchableChannels';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuildPeople } from '@/shared/hooks/useGuildPeople';

interface FiltersModalProps extends ModalRenderProps {
  place: SearchPlace;
  filters: SearchFilters;

  /** The rest of the search, which also has to fit. */
  text: string;

  onApply: (filters: SearchFilters) => void;
}

/** The window with the people and channels of a server or DM. */
export const FiltersModal = ({ place, ...props }: FiltersModalProps) => {
  const members = useGuildPeople(place.type === 'guild' ? place.id : '');
  const users = useClientStore('users', (state) => state.users);

  const people = useMemo(() => {
    return place.type === 'guild' || !users ? members : findPeople('', { place, channelId: '', limit: Infinity });
  }, [place, members, users]);

  const channels = useMemo(() => {
    return getSearchableChannels(place).map((channel) => ({ ...channel, name: getSearchName(channel) }));
  }, [place]);

  return <SearchFiltersModal {...props} people={people} channels={channels} isDms={place.type === 'directMessages'} />;
};
