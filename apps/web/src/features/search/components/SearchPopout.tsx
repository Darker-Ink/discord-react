import { intl, t } from '@discord/i18n';
import { AccessibilityAnnouncer, Text } from 'discord-mana';
import clsx from 'clsx';
import { Fragment, useEffect, useImperativeHandle, useState, type ReactNode, type Ref } from 'react';
import { SearchRowItem, type SearchRow } from './SearchRowItem';
import styles from './SearchPopout.module.css';

export interface SearchRowGroup {
  id: string;

  /** Without one they're rows of their own. */
  title?: string;

  /** At the end of the title's line. */
  button?: ReactNode;

  rows: SearchRow[];
}

/** For the keys that are pressed in the field. */
export interface SearchPopoutHandle {
  move: (step: 1 | -1) => void;

  /** Returns false when no row is marked. */
  select: () => boolean;
}

interface SearchPopoutProps {
  ref: Ref<SearchPopoutHandle>;
  id: string;
  groups: SearchRowGroup[];

  /** The first row is marked from the start, and again when this changes. */
  marksFirst: boolean;

  marksFirstKey: string;

  /** Screen readers hear how many there are. */
  announcesCount: boolean;

  /** Gets the id of the marked row's element. */
  onMark: (domId: string | undefined) => void;
}

const RowGroup = ({ group, renderRow }: { group: SearchRowGroup; renderRow: (row: SearchRow) => ReactNode }) => {
  const headerId = `${group.id}-search-header`;

  if (!group.title) {
    return group.rows.map(renderRow);
  }

  return (
    <div className={styles.group} role="group" aria-labelledby={headerId}>
      <div id={headerId} className={styles.groupHeader}>
        <Text variant="body-xs/semibold" color="text-subtle">
          {group.title}
        </Text>

        {group.button}
      </div>

      {group.rows.map(renderRow)}
    </div>
  );
};

/** What can be searched for, under the field. The focus stays in the field. */
export const SearchPopout = ({
  ref,
  id,
  groups,
  marksFirst,
  marksFirstKey,
  announcesCount,
  onMark,
}: SearchPopoutProps) => {
  const [marked, setMarked] = useState<{ key: string; rowId: string | undefined }>();

  const rows = groups.flatMap((group) => group.rows);
  const key = marksFirst ? `${marksFirstKey}:${rows.length > 0}` : '';
  const markedId = marked?.key === key ? marked.rowId : marksFirst ? rows[0]?.id : undefined;
  const markedRow = rows.find((row) => row.id === markedId);
  const getDomId = (row: SearchRow) => `${id}-${row.id}`;
  const markedDomId = markedRow && getDomId(markedRow);

  useImperativeHandle(ref, () => ({
    move: (step) => {
      const index = (markedRow ? rows.indexOf(markedRow) : -1) + step;
      const row = rows[index] ?? (index < 0 ? rows.at(-1) : rows[0]);

      if (row) {
        setMarked({ key, rowId: row.id });
        document.getElementById(getDomId(row))?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    },

    select: () => {
      markedRow?.onSelect();

      return markedRow !== undefined;
    },
  }));

  useEffect(() => onMark(markedDomId), [onMark, markedDomId]);

  useEffect(() => {
    if (announcesCount) {
      AccessibilityAnnouncer.announce(intl.formatToPlainString(t.TOTAL_RESULTS, { count: rows.length }), 'polite');
    }
  }, [announcesCount, rows.length]);

  const renderRow = (row: SearchRow) => (
    <SearchRowItem key={row.id} row={row} domId={getDomId(row)} isSelected={row === markedRow} />
  );

  return (
    <div
      id={id}
      role="listbox"
      tabIndex={-1}
      aria-activedescendant={markedDomId}
      className={clsx(groups.length > 0 && styles.popout)}
      onMouseDown={(event) => event.preventDefault()}
    >
      {groups.map((group, index) => (
        <Fragment key={group.id}>
          {index > 0 && group.title && <div className={styles.divider} />}
          <RowGroup group={group} renderRow={renderRow} />
        </Fragment>
      ))}
    </div>
  );
};
