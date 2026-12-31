import { useId, useMemo, useState, type KeyboardEvent } from 'react';
import { BaseModal, FocusRing, ScrollerAuto, Text, type ModalRenderProps } from 'discord-mana';
import { ExternalLink } from '@/shared/components/ExternalLink';
import { useSelectedRow } from '@/features/account/hooks/useSelectedRow';
import { QUICK_SWITCHER_ARTICLE } from '@/features/account/lib/helpArticles';
import type { QuickSwitcherResult, QuickSwitcherRow as Row } from '@/features/account/lib/quickSwitcher/types';
import styles from './QuickSwitcherModal.module.css';
import { QuickSwitcherRow } from './QuickSwitcherRow';
import { QuickSwitcherTip } from './QuickSwitcherTip';

export interface QuickSwitcherModalProps extends ModalRenderProps {
  /** Usually `searchQuickSwitcher` with the data of the moment. */
  search: (query: string) => Row[];

  /** Called after the modal has closed. */
  onSelect: (result: QuickSwitcherResult) => void;

  initialQuery?: string;
}

export const QuickSwitcherModal = ({ search, onSelect, initialQuery = '', ...props }: QuickSwitcherModalProps) => {
  const id = useId();
  const [query, setQuery] = useState(initialQuery);
  const rows = useMemo(() => search(query), [search, query]);
  const { listRef, selectedIndex, move, hover, handleMouseMove } = useSelectedRow(rows, query);

  const getRowId = (index: number) => `${id}-${index}`;

  const pick = (row?: Row) => {
    if (row && row.type !== 'header') {
      props.onClose();
      onSelect(row);
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const hasModifier = event.ctrlKey || event.metaKey;

    const actions: Record<string, (() => void) | false> = {
      ArrowDown: () => move(1),
      ArrowUp: () => move(-1),
      n: event.ctrlKey && (() => move(1)),
      p: event.ctrlKey && (() => move(-1)),
      k: hasModifier && props.onClose,
      Enter: () => pick(rows[selectedIndex]),

      // The first time it only empties the search.
      Escape: query !== '' && (() => setQuery('')),
    };

    const action = actions[event.key];

    if (action) {
      event.preventDefault();
      event.stopPropagation();
      action();
    }
  };

  const hasNoResults = query !== '' && rows.length === 0;

  return (
    <BaseModal {...props} size="lg" aria-label="Quick Switcher">
      <div className={styles.switcher} onMouseMove={handleMouseMove}>
        <FocusRing>
          <input
            className={styles.search}
            role="combobox"
            aria-label="Quick Switcher"
            aria-controls={id}
            aria-expanded={rows.length > 0}
            aria-activedescendant={selectedIndex >= 0 ? getRowId(selectedIndex) : undefined}
            aria-autocomplete="list"
            placeholder="Where would you like to go?"
            spellCheck={false}
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
          />
        </FocusRing>

        {hasNoResults ? (
          <div className={styles.empty}>
            <Text variant="body-md/medium" color="text-muted">
              Can’t seem to find what you’re looking for?
            </Text>

            <Text variant="body-sm/medium">
              <ExternalLink href={QUICK_SWITCHER_ARTICLE}>Learn more about Quick Switcher</ExternalLink>
            </Text>
          </div>
        ) : (
          <ScrollerAuto className={styles.results}>
            <div ref={listRef} id={id} role="listbox" aria-label="Results">
              {rows.map((row, index) => (
                <QuickSwitcherRow
                  key={`${row.type}-${row.id}`}
                  id={getRowId(index)}
                  row={row}
                  isSelected={index === selectedIndex}
                  onHover={() => hover(index)}
                  onClick={() => pick(row)}
                />
              ))}
            </div>
          </ScrollerAuto>
        )}

        <QuickSwitcherTip hasBorder={query !== ''} />
      </div>
    </BaseModal>
  );
};
