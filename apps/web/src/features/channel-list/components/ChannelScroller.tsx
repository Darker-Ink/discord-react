import { intl, t } from '@discord/i18n';
import { ListNavigatorProvider, ListThin } from 'discord-mana';
import { useCallback, useEffect, useMemo, type MouseEvent, type ReactNode } from 'react';
import { UnreadBar } from '@/shared/components/UnreadBar';
import { useDensity } from '@/shared/hooks/useDensity';
import { useScrollerListNavigator } from '@/shared/hooks/useScrollerListNavigator';
import { useChannelDrag, type ChannelMover } from '@/features/channel-list/hooks/useChannelDrag';
import { useHiddenUnread } from '@/features/channel-list/hooks/useHiddenUnread';
import type { ListItem } from '@/features/channel-list/lib/listItems';
import { getBottomPadding, getItemHeight } from '@/features/channel-list/lib/rowHeights';
import styles from './ChannelScroller.module.css';
import { VoiceBar } from './VoiceBar';

/** Keeps the next row in view too when the list scrolls to one. */
const SCROLL_PADDING = 40;

interface ChannelScrollerProps {
  items: ListItem[];
  selectedId: string | null;
  renderRow: (item: ListItem, height: number) => ReactNode;

  /** What's over the start of the list. */
  paddingTop?: number;

  /** There's always a place at the end to right click. */
  hasFreeRow: boolean;

  mover?: ChannelMover;
  onContextMenu: (event: MouseEvent<HTMLElement>) => void;
  onScroll?: (scrollTop: number) => void;
}

/** The scrolling rows of a channel list, with the bars for what's unread above and below. */
export const ChannelScroller = ({
  items,
  selectedId,
  renderRow,
  paddingTop = 0,
  hasFreeRow,
  mover,
  onContextMenu,
  onScroll,
}: ChannelScrollerProps) => {
  const density = useDensity();
  const { navigator, listRef, setList, scrollerProps } = useScrollerListNavigator('channels', { startId: selectedId });

  const getHeight = useCallback(
    (row: number) => (items[row] ? getItemHeight(items[row], density) : 0),
    [items, density],
  );

  const { hiddenUnread, update } = useHiddenUnread(listRef, items, getHeight, paddingTop);

  const unpickedVoice = useMemo(() => {
    return items.flatMap((item) => (item.type === 'channel' && item.isUnpickedVoice ? item.states : []));
  }, [items]);

  const scrollToRow = (row: number, animate: boolean) => {
    listRef.current?.scrollToIndex({ section: 0, row, animate, padding: SCROLL_PADDING });
  };

  const focusRow = (focusedId: string) => {
    scrollToRow(
      items.findIndex(({ id }) => id === focusedId),
      false,
    );

    requestAnimationFrame(() => navigator.setFocus(focusedId));
  };

  const dragProps = useChannelDrag(items, focusRow, mover);

  const showUnread = () => {
    if (hiddenUnread) {
      scrollToRow(hiddenUnread.row, true);
    }
  };

  useEffect(() => {
    const row = items.findIndex(({ type, id }) => (type === 'channel' || type === 'thread') && id === selectedId);

    if (row >= 0) {
      scrollToRow(row, false);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when another channel is opened.
  }, [selectedId]);

  return (
    <div className={styles.container} onContextMenu={onContextMenu} {...dragProps}>
      <UnreadBar
        position="top"
        isShown={hiddenUnread?.position === 'top'}
        mentionCount={hiddenUnread?.mentionCount ?? 0}
        onClick={showUnread}
      />

      <ListNavigatorProvider navigator={navigator}>
        <ListThin
          {...scrollerProps}
          ref={setList}
          className={styles.scroller}
          fade
          innerTag="ul"
          innerAriaLabel={intl.string(t.CHANNELS)}
          sections={[items.length]}
          sectionHeight={0}
          rowHeight={(_section, row) => getHeight(row ?? 0)}
          renderRow={({ row }) => {
            const item = items[row];

            // The scroller can still have the rows from before a category was closed.
            return item ? renderRow(item, getHeight(row)) : null;
          }}
          paddingTop={paddingTop}
          paddingBottom={getBottomPadding(density, hasFreeRow)}
          onResize={update}
          onScroll={({ currentTarget }) => {
            update();
            onScroll?.(currentTarget.scrollTop);
          }}
        />
      </ListNavigatorProvider>

      <UnreadBar
        position="bottom"
        isShown={hiddenUnread?.type === 'unread' && hiddenUnread.position === 'bottom'}
        mentionCount={hiddenUnread?.mentionCount ?? 0}
        onClick={showUnread}
      />

      <VoiceBar isShown={hiddenUnread?.type === 'voice'} states={unpickedVoice} onClick={showUnread} />
    </div>
  );
};
