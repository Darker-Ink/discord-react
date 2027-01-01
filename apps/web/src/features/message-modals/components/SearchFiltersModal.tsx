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
  AUTHOR_TYPE_OPTIONS,
  createPersonOption,
  MEDIA_OPTIONS,
  PINNED_OPTIONS,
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

interface SearchFiltersModalProps extends ModalRenderProps {
  filters?: SearchFilters;

  /** Who can be picked for "From" and "Mentions". */
  people: Person[];

  /** The channels or DMs that can be searched. "In" is left out without any. */
  channels?: ChannelSummary[];

  /** The search goes through DMs and not a server. */
  isDms?: boolean;

  onApply: (filters: SearchFilters) => void;
}

export const SearchFiltersModal = ({
  filters: applied = NO_FILTERS,
  people,
  channels = [],
  isDms = false,
  onApply,
  ...props
}: SearchFiltersModalProps) => {
  const [filters, setFilters] = useState(applied);
  const count = countFilters(filters);
  const currentUser = useCurrentUser();

  const peopleOptions = useMemo(() => people.map(createPersonOption), [people]);
  const personExample = `ex. ${currentUser?.username ?? 'Wumpus'}`;

  // Without the category, which says nothing about where to search.
  const searchableChannels = useMemo(
    () => channels.filter(({ type }) => type !== ChannelType.GuildCategory),
    [channels],
  );

  const getName = (id: string) => {
    return people.find((user) => user.id === id)?.username ?? channels.find((channel) => channel.id === id)?.name ?? id;
  };

  const change =
    <Key extends keyof SearchFilters>(key: Key) =>
    (value: SearchFilters[Key]) => {
      const next = { ...filters, [key]: value };

      if (countFilters(next) > count && isSearchTooLong(next, getName)) {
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
      title="Filters"
      actions={[
        { text: 'Cancel', variant: 'secondary', onClick: props.onClose },
        { text: 'Apply Filters', variant: 'primary', disabled: areFiltersEqual(filters, applied), onClick: apply },
      ]}
      actionBarInput={
        <TextButton
          text={count > 0 ? `Clear Filters (${count})` : 'Clear Filters'}
          disabled={count === 0}
          onClick={() => setFilters(NO_FILTERS)}
        />
      }
    >
      <div className={styles.filters}>
        <MultiSelect
          label="From"
          description="Sent by any of the selected users"
          placeholder={personExample}
          options={peopleOptions}
          value={filters.from}
          onChange={change('from')}
        />

        {searchableChannels.length > 0 && (
          <ChannelPicker
            multiple
            wrapTags
            closeOnSelect={false}
            label="In"
            description={`Sent in any of the selected ${isDms ? 'DMs' : 'channels'}`}
            placeholder={`ex. ${searchableChannels[0]?.name ?? 'general'}`}
            channels={searchableChannels}
            value={filters.in}
            onChange={change('in')}
          />
        )}

        <MultiSelect
          label="Has"
          description="Includes any of the selected types of data"
          placeholder="Any content"
          options={MEDIA_OPTIONS}
          value={filters.has}
          onChange={change('has')}
        />

        <MultiSelect
          label="Mentions"
          description="Mentions any of the selected users"
          placeholder={personExample}
          options={peopleOptions}
          value={filters.mentions}
          onChange={change('mentions')}
        />

        <DateFilterFields
          dates={filters.dates}
          onChange={change('dates')}
          onAdd={() => change('dates')([...filters.dates, createDateFilter()])}
        />

        <MultiSelect
          label="Author Type"
          description="Sent by any of the selected types of author"
          placeholder="ex. Bot"
          options={AUTHOR_TYPE_OPTIONS}
          value={filters.authorTypes}
          onChange={change('authorTypes')}
        />

        <Select
          fullWidth
          label="Pinned"
          description="If the message is pinned or not"
          placeholder="ex. True"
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
