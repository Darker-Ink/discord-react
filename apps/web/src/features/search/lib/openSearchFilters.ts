import { getSearchKey, type Channel, type SearchPlace } from '@discord/core';
import { searchModals } from '@/features/search/modals';
import { joinSearch, splitSearch } from './filterText';
import { closeSearch, search } from './searchActions';
import { getSearchText, updateSearchEntry } from './searchStore';

/** All filters in a window. They come from what's in the field, and go back there. */
export const openSearchFilters = (channel: Channel, place: SearchPlace) => {
  const key = getSearchKey(place);
  const { filters, rest } = splitSearch(getSearchText(key), place);

  return searchModals.filters.open({
    place,
    filters,
    text: rest,

    onApply: (next) => {
      const text = joinSearch({ filters: next, rest });

      if (!text) {
        closeSearch(key);

        return;
      }

      updateSearchEntry(key, { text: `${text} ` });
      search(place, text, place.type === 'guild' ? place.id : channel.id);
    },
  });
};
