import { intl, t } from '@discord-react/intl';
import { useId, useMemo, useState, type ReactNode } from 'react';
import { ListThin, Text, TextInput, type TagGraphic } from 'discord-mana';
import { PickerRow } from './PickerRow';
import styles from './SearchPicker.module.css';
import { useActiveRow } from './useActiveRow';

const ROW_HEIGHT = 40;

export interface PickerProps<Item> {
  selected: Item[];
  onChange: (selected: Item[]) => void;

  /** How many can be selected. No limit when it's left out. */
  limit?: number;

  placeholder?: string;

  /** Shown when nothing matches the search. */
  emptyText?: string;

  /** For lists that are searched on the server. */
  onSearch?: (query: string) => void;

  /** Extra content above the list, like an error. */
  notice?: ReactNode;
}

export interface SearchPickerProps<Item> extends PickerProps<Item> {
  items: Item[];

  /** Names the list for screen readers. */
  label: string;

  getTag: (item: Item) => { label: string; icon?: TagGraphic };

  /** Everything the search looks through. */
  getSearchTexts: (item: Item) => string[];

  renderItem: (item: Item) => ReactNode;
}

/** A search field with what's selected in it, above a list to pick from. The base of the other pickers. */
export const SearchPicker = <Item extends { id: string }>({
  items,
  label,
  selected,
  onChange,
  limit = Infinity,
  placeholder = intl.string(t.SEARCH),
  emptyText = intl.string(t.NO_RESULTS_FOUND),
  onSearch,
  notice,
  getTag,
  getSearchTexts,
  renderItem,
}: SearchPickerProps<Item>) => {
  const id = useId();
  const [query, setQuery] = useState('');

  const selectedIds = useMemo(() => new Set(selected.map((item) => item.id)), [selected]);
  const isFull = selected.length >= limit;

  const search = query.trim().toLowerCase();
  const matches = items.filter((item) => getSearchTexts(item).some((text) => text.toLowerCase().includes(search)));

  const isDisabled = (item: Item) => isFull && !selectedIds.has(item.id);

  const updateQuery = (next: string) => {
    setQuery(next);
    onSearch?.(next);
  };

  const removeIds = (ids: Set<unknown>) => onChange(selected.filter((item) => !ids.has(item.id)));

  const toggle = (item: Item) => {
    if (isDisabled(item)) {
      return;
    }

    if (selectedIds.has(item.id)) {
      removeIds(new Set([item.id]));
    } else {
      onChange([...selected, item]);
    }

    updateQuery('');
  };

  const { listRef, activeRow, setActiveRow, handleKeyDown } = useActiveRow(matches.length, search, (row) => {
    toggle(matches[row]);
  });

  const getRowId = (row: number) => `${id}-${row}`;

  return (
    <div className={styles.picker}>
      <TextInput
        autoFocus
        fullWidth
        role="combobox"
        aria-label={placeholder}
        aria-expanded
        aria-controls={id}
        aria-activedescendant={activeRow >= 0 ? getRowId(activeRow) : undefined}
        placeholder={selected.length === 0 ? placeholder : ''}
        value={query}
        onChange={updateQuery}
        onKeyDown={(event) => {
          if (event.key === 'Backspace' && query === '' && selected.length > 0) {
            onChange(selected.slice(0, -1));
          } else if (event.key === 'Escape' && query !== '') {
            // The first press clears the search, the next one closes the modal.
            event.stopPropagation();
            updateQuery('');
          } else {
            handleKeyDown(event);
          }
        }}
        leading={
          selected.length > 0
            ? {
                type: 'tags',
                label: intl.string(t.SELECTED_TAGS_HEADING),
                items: selected.map((item) => ({ id: item.id, ...getTag(item) })),
                onRemove: removeIds,
              }
            : undefined
        }
      />

      {notice}

      {matches.length > 0 ? (
        <ListThin
          ref={listRef}
          className={styles.list}
          innerId={id}
          innerRole="listbox"
          innerAriaLabel={label}
          innerAriaMultiselectable
          sections={[matches.length]}
          sectionHeight={0}
          rowHeight={ROW_HEIGHT}
          renderRow={({ row }) => {
            const item = matches[row];

            return (
              <PickerRow
                key={item.id}
                id={getRowId(row)}
                isActive={row === activeRow}
                isSelected={selectedIds.has(item.id)}
                isDisabled={isDisabled(item)}
                onHover={() => setActiveRow(row)}
                onClick={() => toggle(item)}
              >
                {renderItem(item)}
              </PickerRow>
            );
          }}
        />
      ) : (
        <div className={`${styles.list} ${styles.empty}`}>
          <Text variant="body-md/normal" color="text-muted">
            {emptyText}
          </Text>
        </div>
      )}
    </div>
  );
};
