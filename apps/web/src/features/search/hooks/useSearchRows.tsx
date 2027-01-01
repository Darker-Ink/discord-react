import { isPrivateChannel, type Channel, type SearchPlace } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useEffect } from 'react';
import { ClearHistoryButton } from '@/features/search/components/ClearHistoryButton';
import type { SearchRowGroup } from '@/features/search/components/SearchPopout';
import {
  createAnswerRow,
  createFilterRow,
  createFindInRow,
  createHistoryRow,
  createMoreFiltersRow,
  createSearchRow,
  createSuggestionRow,
} from '@/features/search/components/SearchRows';
import type { SearchMode } from '@/features/search/lib/getSearchMode';
import { getSuggestions } from '@/features/search/lib/getSuggestions';
import { removeChannels } from '@/features/search/lib/readSearch';
import { getChannelAnswer } from '@/features/search/lib/searchableChannels';
import { useSearchHistory } from '@/features/search/lib/searchHistory';
import { canFindChannels, canFindPeople } from '@/features/search/lib/searchPlace';
import { getFilterName } from '@/features/search/lib/searchWords';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

export interface SearchRowsOptions {
  channel: Channel;
  place: SearchPlace;
  historyId: string;
  text: string;
  mode: SearchMode;

  /** Puts text where the cursor is. `isDone` starts the search right after that. */
  onInsert: (text: string, isDone: boolean) => void;

  onSearch: () => void;
  onOpenFilters: () => void;
}

const FILTER_ROWS = ['from', 'in', 'has', 'mentions'] as const;

/** Members that the client doesn't know yet arrive in the store. */
const useMemberSearch = (place: SearchPlace, mode: SearchMode) => {
  const isForPeople = mode.type === 'text' || (mode.type === 'answer' && /from|mentions/.test(mode.word));
  const query = isForPeople ? mode.query : '';
  const guildId = place.type === 'guild' ? place.id : '';

  useClientStore('members', ({ members }) => members[guildId]);

  useEffect(() => {
    if (guildId && query) {
      client.members.find([guildId], query);
    }
  }, [guildId, query]);
};

/** What the field suggests for what's written in it. */
export const useSearchRows = (options: SearchRowsOptions): SearchRowGroup[] => {
  const { channel, place, historyId, text, mode, onInsert, onSearch, onOpenFilters } = options;
  const savedSearches = useSearchHistory(historyId);
  const guildId = place.type === 'guild' ? place.id : null;

  useMemberSearch(place, mode);

  const createFilterGroup = (): SearchRowGroup => {
    const words = FILTER_ROWS.filter((word) => {
      return word === 'has' || (word === 'in' ? canFindChannels(place) : canFindPeople());
    });

    return {
      id: 'filters',
      title: intl.string(t.FILTERS),

      rows: [
        ...words.map((word) => createFilterRow(word, () => onInsert(`${getFilterName(word)} `, false))),
        createMoreFiltersRow(true, onOpenFilters),
      ],
    };
  };

  const createHistoryGroup = (): SearchRowGroup[] => {
    const texts = place.type === 'channel' ? savedSearches.map(removeChannels) : savedSearches;
    const searches = canFindPeople() ? [...new Set(texts)].filter(Boolean) : [];

    if (searches.length === 0) {
      return [];
    }

    return [
      {
        id: 'history',
        title: intl.string(t.SEARCH_GROUP_HEADER_HISTORY),
        button: <ClearHistoryButton historyId={historyId} />,
        rows: searches.map((saved) => createHistoryRow(saved, place, () => onInsert(saved, true))),
      },
    ];
  };

  if (mode.type === 'empty') {
    // With all DMs there's a quick way to this one.
    const isInDms = place.type === 'directMessages' && isPrivateChannel(channel) && canFindPeople();
    const findHere = () => onInsert(`${getFilterName('in')} ${getChannelAnswer(channel)}`, true);

    return [
      ...(isInDms ? [{ id: 'channel', rows: [createFindInRow(channel, findHere)] }] : []),
      createFilterGroup(),
      ...createHistoryGroup(),
    ];
  }

  const suggestions = getSuggestions(mode, { place, channelId: channel.id, text });

  if (mode.type === 'answer') {
    return suggestions.map(({ word, title, suggestions: answers }) => ({
      id: word,
      title: intl.string(title),

      rows: answers.map((suggestion) => {
        return createAnswerRow(suggestion, { word, guildId, onSelect: () => onInsert(suggestion.answer, true) });
      }),
    }));
  }

  const searchRows = text.trim() ? [createSearchRow(text, place, onSearch)] : [];

  if (suggestions.length === 0) {
    return [{ id: 'search', rows: searchRows }, createFilterGroup()];
  }

  return [
    { id: 'search', rows: [...searchRows, createMoreFiltersRow(false, onOpenFilters)] },

    ...suggestions.map(({ word, title, suggestions: answers }) => ({
      id: word,
      title: intl.string(title),

      rows: answers.map((suggestion) => {
        const onSelect = () => onInsert(`${getFilterName(word)} ${suggestion.answer}`, false);

        return createSuggestionRow(suggestion, { word, guildId, onSelect });
      }),
    })),
  ];
};
