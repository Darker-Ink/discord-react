import { useEffect, useId, useRef, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode } from 'react';
import { intl, t } from '@discord-react/intl';
import { BaseModal, FocusRing, ListAuto, type ModalRenderProps } from 'discord-mana';
import { useContextMenu, type ContextMenuProps } from '@/shared/hooks/useContextMenu';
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

  /** Calls back when a search can have other results than before, like after more people were loaded. */
  watch?: (onChange: () => void) => () => void;

  /** What opens with a right click, or with Alt and Enter for the selected row. */
  renderMenu?: (result: QuickSwitcherResult, props: ContextMenuProps) => ReactNode;

  initialQuery?: string;
}

const watchNothing = () => () => {};

export const QuickSwitcherModal = ({
  search,
  onSelect,
  watch = watchNothing,
  renderMenu,
  initialQuery = '',
  ...props
}: QuickSwitcherModalProps) => {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [rows, setRows] = useState(() => search(initialQuery));
  const { listRef, selectedIndex, move, hover, ignoreMouse, handleMouseMove } = useSelectedRow(rows, query);
  const selectedRow = rows[selectedIndex];

  const changeQuery = (next: string) => {
    setQuery(next);
    setRows(search(next));
  };

  useEffect(() => watch(() => setRows(search(query))), [watch, search, query]);

  const { openContextMenu, contextMenu } = useContextMenu((menuProps) => {
    const closeAll = () => {
      menuProps.onClose();
      props.onClose();
    };

    return selectedRow && selectedRow.type !== 'header' && renderMenu?.(selectedRow, { onClose: closeAll });
  });

  const getRowId = (index: number) => `${id}-${index}`;

  const pick = (row?: Row) => {
    if (row && row.type !== 'header') {
      props.onClose();
      onSelect(row, { opensChat: query.startsWith('#') });
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    ignoreMouse();

    const hasModifier = event.ctrlKey || event.metaKey;

    const actions: Record<string, (() => void) | false> = {
      ArrowDown: () => move(1),
      ArrowUp: () => move(-1),
      n: event.ctrlKey && (() => move(1)),
      p: event.ctrlKey && (() => move(-1)),
      k: hasModifier && props.onClose,
      t: hasModifier && props.onClose,
      Enter: () => (event.altKey ? openContextMenu(event) : pick(selectedRow)),

      // The first time it only empties the search.
      Escape: query !== '' && (() => changeQuery('')),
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
      changeQuery(query + event.clipboardData.getData('text'));
      inputRef.current?.focus();
    }
  };

  // Suggestions aren't announced.
  const isExpanded = query !== '' && rows.length > 0;
  const hasNoResults = query !== '' && rows.length === 0;

  return (
    <BaseModal {...props} size="lg" aria-label={intl.string(t.QUICK_SWITCHER)}>
      <div className={styles.switcher} onMouseMove={handleMouseMove} onPaste={handlePaste}>
        <FocusRing>
          <input
            ref={inputRef}
            className={styles.search}
            role="combobox"
            aria-label={intl.string(t.QUICK_SWITCHER)}
            aria-controls={id}
            aria-expanded={isExpanded}
            aria-activedescendant={isExpanded && selectedRow ? getRowId(selectedIndex) : undefined}
            aria-autocomplete="list"
            placeholder={intl.string(t.QUICKSWITCHER_PLACEHOLDER)}
            spellCheck={false}
            autoFocus
            value={query}
            onChange={(event) => changeQuery(event.target.value)}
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
                  onContextMenu={openContextMenu}
                />
              )}
            />
          )}
        </div>

        <QuickSwitcherTip hasBorder={query !== ''} />
      </div>

      {contextMenu}
    </BaseModal>
  );
};
