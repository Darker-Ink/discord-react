import { intl, t } from '@discord/i18n';
import { useMemo, useState } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import {
  Modal,
  SearchableSelect,
  Select,
  TextButton,
  type ListboxOption,
  type ModalRenderProps,
  type SearchableSelectProps,
} from 'discord-mana';
import {
  PINNED_OPTIONS,
  useAuthorTypeOptions,
  useMediaOptions,
} from '@/features/message-modals/lib/searchFilterOptions';
import {
  areFiltersEqual,
  countFilters,
  createDateFilter,
  isSearchTooLong,
  NO_FILTERS,
  type SearchFilters,
} from '@/features/message-modals/lib/searchFilters';
import { sendModals } from '@/features/message-modals/lib/sendModals';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { ChannelPicker } from '@/shared/components/ChannelPicker';
import type { ChannelSummary } from '@/shared/lib/channels';
import type { Person } from '@/shared/lib/names';
import { DateFilterFields } from './DateFilterFields';
import { PeopleSelect } from './PeopleSelect';
import styles from './SearchFiltersModal.module.css';

interface MultiSelectProps<Value> extends Pick<SearchableSelectProps, 'label' | 'description' | 'placeholder'> {
  options: (ListboxOption & { value: Value })[];
  value: Value[];
  onChange: (value: Value[]) => void;
}

const MultiSelect = <Value,>({ onChange, ...props }: MultiSelectProps<Value>) => (
  <SearchableSelect<ListboxOption & { value: Value }>
    {...props}
    wrapTags
    selectionMode="multiple"
    closeOnSelect={false}
    onSelectionChange={onChange as (values: unknown[]) => void}
  />
);

/** What's picked comes first the next time the list is made. */
const putPickedFirst = <Value,>(options: (ListboxOption & { value: Value })[], picked: Value[]) => [
  ...picked.flatMap((value) => options.find((option) => option.value === value) ?? []),
  ...options.filter(({ value }) => !picked.includes(value)),
];

interface SearchFiltersModalProps extends ModalRenderProps {
  filters?: SearchFilters;

  /** The rest of the search, which has to fit with the filters. */
  text?: string;

  /** For "From" and "Mentions". */
  findPeople: (query: string) => Person[];

  getPerson: (id: string) => Person | undefined;
  onSearchPeople: (query: string) => void;

  /** The channels or DMs that can be searched. "In" is left out without any. */
  channels?: ChannelSummary[];

  /** The search goes through DMs and not a server. */
  isDms?: boolean;

  onApply: (filters: SearchFilters) => void;
}

export const SearchFiltersModal = ({
  filters: applied = NO_FILTERS,
  text = '',
  findPeople,
  getPerson,
  onSearchPeople,
  channels = [],
  isDms = false,
  onApply,
  ...props
}: SearchFiltersModalProps) => {
  const [filters, setFilters] = useState(applied);
  const count = countFilters(filters);
  const currentUser = useCurrentUser();

  const username = currentUser?.username ?? intl.string(t.WUMPUS);
  const mediaOptions = useMediaOptions();
  const authorTypeOptions = useAuthorTypeOptions();

  // Without the category, which says nothing about where to search.
  const searchableChannels = useMemo(
    () => channels.filter(({ type }) => type !== ChannelType.GuildCategory),
    [channels],
  );

  const getName = (id: string) => {
    return getPerson(id)?.username ?? channels.find((channel) => channel.id === id)?.name ?? id;
  };

  const change =
    <Key extends keyof SearchFilters>(key: Key) =>
    (value: SearchFilters[Key]) => {
      const next = { ...filters, [key]: value };

      if (countFilters(next) > count && isSearchTooLong(next, text, getName)) {
        void sendModals.searchTooLong.open();
      } else {
        setFilters(next);
      }
    };

  const apply = () => {
    onApply(filters);
    props.onClose();
  };

  return (
    <Modal
      {...props}
      title={intl.string(t.SEARCH_FILTERS_MODAL_TITLE)}
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', onClick: props.onClose },
        {
          text: intl.string(t.SEARCH_FILTERS_MODAL_APPLY_FILTERS),
          variant: 'primary',
          disabled: areFiltersEqual(filters, applied),
          onClick: apply,
        },
      ]}
      actionBarInput={
        <TextButton
          text={
            count > 0
              ? `${intl.string(t.SEARCH_FILTERS_MODAL_CLEAR_FILTERS)} (${count})`
              : intl.string(t.SEARCH_FILTERS_MODAL_CLEAR_FILTERS)
          }
          disabled={count === 0}
          onClick={() => setFilters(NO_FILTERS)}
        />
      }
    >
      <div className={styles.filters}>
        <PeopleSelect
          label={intl.string(t.SEARCH_FILTERS_MODAL_FROM_FILTER_LABEL)}
          description={intl.string(t.SEARCH_FILTERS_MODAL_FROM_FILTER_SUBLABEL)}
          placeholder={intl.formatToPlainString(t.SEARCH_FILTERS_MODAL_FROM_PLACEHOLDER, { username })}
          findPeople={findPeople}
          getPerson={getPerson}
          onSearch={onSearchPeople}
          value={filters.from}
          onChange={change('from')}
        />

        {searchableChannels.length > 0 && (
          <ChannelPicker
            multiple
            wrapTags
            closeOnSelect={false}
            label={intl.string(t.SEARCH_FILTERS_MODAL_IN_FILTER_LABEL)}
            description={
              isDms
                ? intl.string(t.SEARCH_FILTERS_MODAL_IN_FILTER_DMS_SUBLABEL)
                : intl.string(t.SEARCH_FILTERS_MODAL_IN_FILTER_SUBLABEL)
            }
            placeholder={intl.formatToPlainString(t.SEARCH_FILTERS_MODAL_IN_PLACEHOLDER, {
              channelName: searchableChannels[0]?.name ?? 'general',
            })}
            channels={searchableChannels}
            value={filters.in}
            onChange={change('in')}
          />
        )}

        <MultiSelect
          label={intl.string(t.SEARCH_FILTERS_MODAL_HAS_FILTER_LABEL)}
          description={intl.string(t.SEARCH_FILTERS_MODAL_HAS_FILTER_SUBLABEL)}
          placeholder={intl.string(t.SEARCH_FILTERS_MODAL_HAS_PLACEHOLDER)}
          options={putPickedFirst(mediaOptions, filters.has)}
          value={filters.has}
          onChange={change('has')}
        />

        <PeopleSelect
          label={intl.string(t.SEARCH_FILTERS_MODAL_MENTIONS_FILTER_LABEL)}
          description={intl.string(t.SEARCH_FILTERS_MODAL_MENTIONS_FILTER_SUBLABEL)}
          placeholder={intl.formatToPlainString(t.SEARCH_FILTERS_MODAL_MENTIONS_PLACEHOLDER, { username })}
          findPeople={findPeople}
          getPerson={getPerson}
          onSearch={onSearchPeople}
          value={filters.mentions}
          onChange={change('mentions')}
        />

        <DateFilterFields
          dates={filters.dates}
          onChange={change('dates')}
          onAdd={() => change('dates')([...filters.dates, createDateFilter()])}
        />

        <MultiSelect
          label={intl.string(t.SEARCH_FILTERS_MODAL_AUTHOR_TYPE_FILTER_LABEL)}
          description={intl.string(t.SEARCH_FILTERS_MODAL_AUTHOR_TYPE_FILTER_SUBLABEL)}
          placeholder={intl.string(t.SEARCH_FILTERS_MODAL_AUTHOR_TYPE_PLACEHOLDER)}
          options={authorTypeOptions}
          value={filters.authorTypes}
          onChange={change('authorTypes')}
        />

        <Select
          fullWidth
          label={intl.string(t.SEARCH_FILTERS_MODAL_PINNED_FILTER_LABEL)}
          description={intl.string(t.SEARCH_FILTERS_MODAL_PINNED_FILTER_SUBLABEL)}
          placeholder={intl.string(t.SEARCH_FILTERS_MODAL_PINNED_PLACEHOLDER)}
          selectionMode="single"
          clearable={filters.pinned !== null}
          options={PINNED_OPTIONS}
          value={filters.pinned}
          onSelectionChange={(pinned) => change('pinned')((pinned as boolean | undefined) ?? null)}
        />
      </div>
    </Modal>
  );
};
