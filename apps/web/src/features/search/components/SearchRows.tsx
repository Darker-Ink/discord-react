import { isPrivateChannel, type Channel, type SearchPlace, type SearchWord } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { AvatarSizes, FiltersHorizontalIcon, MagnifyingGlassIcon, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import type { Suggestion } from '@/features/search/lib/getSuggestions';
import { FILTER_ICONS, KIND_ICONS } from '@/features/search/lib/suggestionIcons';
import { getFilterName } from '@/features/search/lib/searchWords';
import { SearchChannel, SearchChannelIcon, SearchChannelName } from './SearchChannel';
import { SearchAvatar, SearchPersonName } from './SearchPerson';
import { SearchPreview } from './SearchPreview';
import type { SearchRow } from './SearchRowItem';
import styles from './SearchRows.module.css';

type FilterRowWord = keyof typeof FILTER_ICONS;

const FILTERS: Record<FilterRowWord, { label: PlainMessage; answer: PlainMessage }> = {
  from: { label: t.SEARCH_FROM_USER_LABEL, answer: t.SEARCH_ANSWER_FROM },
  in: { label: t.SEARCH_IN_CHANNEL_LABEL, answer: t.SEARCH_ANSWER_IN },
  has: { label: t.SEARCH_HAS_LABEL, answer: t.SEARCH_ANSWER_HAS },
  mentions: { label: t.SEARCH_MENTIONS_USER_LABEL, answer: t.SEARCH_ANSWER_MENTIONS },
};

const Label = ({ children }: { children: ReactNode }) => (
  <Text variant="body-sm/medium" color="text-strong">
    {children}
  </Text>
);

const SearchIcon = () => <MagnifyingGlassIcon size="sm" color="currentColor" />;

/** Like "from: user". */
const FilterExample = ({ word, answer }: { word: SearchWord; answer: string }) => (
  <div className={styles.line}>
    <Text variant="body-sm/semibold" color="text-subtle">
      {getFilterName(word)}
    </Text>

    <Text variant="body-sm/medium" color="text-muted">
      {answer}
    </Text>
  </div>
);

export const createFilterRow = (word: FilterRowWord, onSelect: () => void): SearchRow => {
  const Icon = FILTER_ICONS[word];
  const { label, answer } = FILTERS[word];

  return {
    id: word,
    icon: <Icon size="sm" color="currentColor" />,
    label: <Label>{intl.string(label)}</Label>,
    sublabel: <FilterExample word={word} answer={intl.string(answer)} />,
    onSelect,
  };
};

/** Opens the window with all filters. `isInList` is when the others are above it. */
export const createMoreFiltersRow = (isInList: boolean, onSelect: () => void): SearchRow => ({
  id: 'more-filters',
  icon: <FiltersHorizontalIcon size="custom" color="currentColor" width={20} height={20} />,
  label: <Label>{intl.string(isInList ? t.SEARCH_MORE_FILTERS : t.SEARCH_ADD_SEARCH_FILTERS)}</Label>,

  sublabel: isInList && (
    <Text variant="body-sm/medium" color="text-muted">
      {intl.string(t.SEARCH_MORE_FILTERS_AND_MORE_DESCRIPTION)}
    </Text>
  ),

  onSelect,
});

export const createSearchRow = (text: string, place: SearchPlace, onSelect: () => void): SearchRow => ({
  id: 'search',
  icon: <SearchIcon />,

  label: (
    <Text variant="body-sm/medium" color="text-strong" className={styles.line}>
      {intl.format(t.SEARCH_FOR_VALUE_SIMPLE, { value: <SearchPreview key="value" text={text} place={place} /> })}
    </Text>
  ),

  onSelect,
});

/** Searches only the DM that's open. */
export const createFindInRow = (channel: Channel, onSelect: () => void): SearchRow => ({
  id: 'channel',
  icon: <SearchIcon />,

  label: (
    <Text variant="body-sm/medium" color="text-strong" className={styles.line}>
      {intl.format(t.FIND_IN_CHANNEL, { channelName: <SearchChannel key="channel" channel={channel} /> })}
    </Text>
  ),

  onSelect,
});

export const createHistoryRow = (text: string, place: SearchPlace, onSelect: () => void): SearchRow => ({
  id: `history-${text}`,
  icon: <SearchIcon />,
  label: <SearchPreview text={text} place={place} />,
  onSelect,
});

interface SuggestionRowOptions {
  word: SearchWord;
  guildId: string | null;
  onSelect: () => void;
}

/** An answer for the filter that the cursor is at. */
export const createAnswerRow = (
  { answer, kind, user, channel }: Suggestion,
  { guildId, onSelect }: SuggestionRowOptions,
): SearchRow => {
  if (user) {
    return {
      id: user.id,
      icon: <SearchAvatar user={user} guildId={guildId} size={AvatarSizes.SIZE_20} />,

      label: (
        <div className={styles.line}>
          <SearchPersonName user={user} guildId={guildId} />

          <Text variant="body-sm/medium" color="text-subtle">
            {user.username}
          </Text>
        </div>
      ),

      onSelect,
    };
  }

  if (channel) {
    const icon = <SearchChannelIcon channel={channel} size="sm" avatarSize={20} />;
    const label = <SearchChannelName channel={channel} />;

    return {
      id: channel.id,
      icon: !isPrivateChannel(channel) && icon,

      // Pictures are closer to the name than icons.
      label: isPrivateChannel(channel) ? (
        <>
          {icon}
          {label}
        </>
      ) : (
        label
      ),

      onSelect,
    };
  }

  const Icon = KIND_ICONS[kind as keyof typeof KIND_ICONS];

  return {
    id: answer,
    icon: Icon && <Icon size="sm" color="currentColor" />,
    label: <Label>{answer}</Label>,
    onSelect,
  };
};

/** A filter and its answer at once, for a text that fits it. */
export const createSuggestionRow = (
  { user, channel }: Suggestion,
  { word, guildId, onSelect }: SuggestionRowOptions,
): SearchRow => {
  const Icon = FILTER_ICONS[word as FilterRowWord];
  const icon = <Icon size="sm" color="currentColor" />;

  if (channel) {
    return {
      id: `${word}-${channel.id}`,
      icon,

      label: (
        <div className={styles.line}>
          <Label>{getFilterName(word)}</Label>
          <SearchChannel channel={channel} />
        </div>
      ),

      onSelect,
    };
  }

  return {
    id: `${word}-${user?.id}`,
    icon,

    label: user && (
      <div className={styles.line}>
        <SearchAvatar user={user} guildId={guildId} size={AvatarSizes.SIZE_16} />
        <SearchPersonName user={user} guildId={guildId} />
      </div>
    ),

    sublabel: <FilterExample word={word} answer={user?.username ?? ''} />,
    onSelect,
  };
};
