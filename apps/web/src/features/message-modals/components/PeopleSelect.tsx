import { SearchableSelect } from 'discord-mana';
import { useMemo, useState } from 'react';
import { createPersonOption } from '@/features/message-modals/lib/searchFilterOptions';
import type { Person } from '@/shared/lib/names';

interface PeopleSelectProps {
  label: string;
  description: string;
  placeholder: string;

  /** User ids. */
  value: string[];

  onChange: (value: string[]) => void;

  /** The ones that fit best first. Without a query, the ones who wrote last. */
  findPeople: (query: string) => Person[];

  getPerson: (id: string) => Person | undefined;

  /** To ask the server for people that the client doesn't know yet. */
  onSearch: (query: string) => void;
}

const showAll = <Option,>(options: Option[]) => options;

/** Searches for people to pick. Who's picked stays on top of what's found. */
export const PeopleSelect = ({ value, onChange, findPeople, getPerson, onSearch, ...props }: PeopleSelectProps) => {
  const [query, setQuery] = useState('');

  const options = useMemo(() => {
    const found = findPeople(query);
    const picked = value.filter((id) => found.every((person) => person.id !== id)).toReversed();

    return [...picked.flatMap((id) => getPerson(id) ?? []), ...found].map(createPersonOption);
  }, [findPeople, getPerson, query, value]);

  const search = (text: string) => {
    setQuery(text);
    onSearch(text);
  };

  return (
    <SearchableSelect
      {...props}
      wrapTags
      selectionMode="multiple"
      closeOnSelect={false}
      customMatchSorter={showAll}
      options={options}
      value={value}
      onSelectionChange={onChange}
      onQueryChange={(event) => search(event.target.value)}
      onBlur={() => setQuery('')}
    />
  );
};
