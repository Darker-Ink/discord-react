import { useId, useMemo, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { intl, t } from '@discord-react/intl';
import { BaseModal, FocusRing, ListAuto, type ModalRenderProps } from 'discord-mana';
import { ExternalLink } from '@/shared/components/ExternalLink';
import { useSelectedRow } from '@/features/account/hooks/useSelectedRow';
import { QUICK_SWITCHER_ARTICLE } from '@/features/account/lib/helpArticles';
import type { QuickSwitcherResult, QuickSwitcherRow as Row } from '@/features/account/lib/quickSwitcher/types';
import styles from './QuickSwitcherModal.module.css';
import { QuickSwitcherRow } from './QuickSwitcherRow';
import { QuickSwitcherTip } from './QuickSwitcherTip';

const ROW_HEIGHT = 34;

export interface QuickSwitcherModalProps extends ModalRenderProps {
  /** Usually `searchQuickSwitcher` with the data of the moment. */
  search: (query: string) => Row[];

  /** Called after the modal has closed. A search for text channels opens the chat of a voice channel. */
  onSelect: (result: QuickSwitcherResult, options: { opensChat: boolean }) => void;

  initialQuery?: string;
}

export const QuickSwitcherModal = ({ search, onSelect, initialQuery = '', ...props }: QuickSwitcherModalProps) => {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const rows = useMemo(() => search(query), [search, query]);
  const { listRef, selectedIndex, move, hover, handleMouseMove } = useSelectedRow(rows, query);

  const getRowId = (index: number) => `${id}-${index}`;

  const pick = (row?: Row) => {
    if (row && row.type !== 'header') {
      props.onClose();
      onSelect(row, { opensChat: query.startsWith('#') });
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
      t: hasModifier && props.onClose,
      Enter: () => pick(rows[selectedIndex]),

      // The first time it only empties the search.
      Escape: query !== '' && (() => setQuery('')),
    };

    const action = actions[event.key.length === 1 ? event.key.toLowerCase() : event.key];

    if (action) {
      event.preventDefault();
      event.stopPropagation();
      action();
    }
  };

  /** Pasting works from anywhere in the modal. */
  const handlePaste = (event: ClipboardEvent) => {
    if (event.target !== inputRef.current) {
      event.preventDefault();
      setQuery(query + event.clipboardData.getData('text'));
      inputRef.current?.focus();
    }
  };

  const hasNoResults = query !== '' && rows.length === 0;

  return (
    <BaseModal {...props} size="lg" aria-label="Quick Switcher">
      <div className={styles.switcher} onMouseMove={handleMouseMove} onPaste={handlePaste}>
        <FocusRing>
          <input
            ref={inputRef}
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

        <div className={styles.results}>
          {hasNoResults && (
            <div className={styles.empty}>
              <div className={styles.emptyNote}>{intl.string(t.QUICKSWITCHER_EMPTY_TEXT)}</div>

              <div className={styles.emptyLink}>
                <ExternalLink href={QUICK_SWITCHER_ARTICLE}>{intl.string(t.QUICKSWITCHER_EMPTY_CTA)}</ExternalLink>
              </div>
            </div>
          )}

          {rows.length > 0 && (
            <ListAuto
              ref={listRef}
              className={styles.list}
              innerId={id}
              innerRole="listbox"
              aria-label={intl.string(t.QUICK_SWITCHER_RESULTS_LABEL)}
              sections={[rows.length]}
              sectionHeight={0}
              rowHeight={ROW_HEIGHT}
              paddingBottom={10}
              renderRow={({ row: index }) => (
                <QuickSwitcherRow
                  key={`${rows[index].type}-${rows[index].id}`}
                  id={getRowId(index)}
                  row={rows[index]}
                  isSelected={index === selectedIndex}
                  onHover={() => hover(index)}
                  onClick={() => pick(rows[index])}
                />
              )}
            />
          )}
        </div>

        <QuickSwitcherTip hasBorder={query !== ''} />
      </div>
    </BaseModal>
  );
};
