import type { ListItem } from './listItems';

interface Viewport {
  top: number;
  bottom: number;
}

export interface HiddenUnread {
  position: 'top' | 'bottom';

  /** 0 when there are only unread messages. */
  mentionCount: number;

  /** The row to scroll to. */
  row: number;
}

interface Row {
  row: number;
  isUnread: boolean;
  mentionCount: number;
}

const isUnreadRow = ({ isUnread }: Row) => isUnread;

const hasMention = ({ mentionCount }: Row) => mentionCount > 0;

const toRow = (item: ListItem, row: number): Row => {
  return item.type === 'channel' || item.type === 'thread'
    ? { row, isUnread: item.isUnread && !item.isMuted, mentionCount: item.mentionCount }
    : { row, isUnread: false, mentionCount: 0 };
};

/** Both lists start with the row that's closest to what's visible. */
const findNext = (above: Row[], below: Row[], matches: (row: Row) => boolean): HiddenUnread | null => {
  const [position, rows] = below.some(matches) ? (['bottom', below] as const) : (['top', above] as const);
  const next = rows.find(matches);

  return next
    ? { position, row: next.row, mentionCount: rows.reduce((sum, { mentionCount }) => sum + mentionCount, 0) }
    : null;
};

/** What the bar over the list is for: mentions first, then unread messages. Null when one is visible already. */
export const findHiddenUnread = (
  items: ListItem[],
  getHeight: (row: number) => number,
  paddingTop: number,
  viewport: Viewport,
): HiddenUnread | null => {
  const above: Row[] = [];
  const visible: Row[] = [];
  const below: Row[] = [];
  let top = paddingTop;

  for (const [index, item] of items.entries()) {
    const bottom = top + getHeight(index);

    if (bottom <= viewport.top) {
      above.unshift(toRow(item, index));
    } else if (top >= viewport.bottom) {
      below.push(toRow(item, index));
    } else {
      visible.push(toRow(item, index));
    }

    top = bottom;
  }

  const mention = visible.some(hasMention) ? null : findNext(above, below, hasMention);

  if (mention) {
    return mention;
  }

  const unread = visible.some(isUnreadRow) ? null : findNext(above, below, isUnreadRow);

  return unread && { ...unread, mentionCount: 0 };
};
