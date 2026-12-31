import type { Guild } from '@discord-react/core';
import { appearance } from '@discord-react/settings';
import { ListThin, type ListScrollerHandle } from 'discord-mana';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { UnreadBar } from '@/shared/components/UnreadBar';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { useHiddenUnread } from '@/features/channel-list/hooks/useHiddenUnread';
import { useListItems } from '@/features/channel-list/hooks/useListItems';
import { getRowHeights } from '@/features/channel-list/lib/rowHeights';
import { CategoryRow } from './CategoryRow';
import { ChannelRow } from './ChannelRow';
import styles from './GuildChannels.module.css';
import { ThreadRow } from './ThreadRow';

/** Keeps the next row in view too when the list scrolls to one. */
const SCROLL_PADDING = 40;

interface GuildChannelsProps {
  guild: Guild;

  /** What the banner covers of the list. */
  bannerHeight: number;

  onScroll: (scrollTop: number) => void;
}

export const GuildChannels = ({ guild, bannerHeight, onScroll }: GuildChannelsProps) => {
  const { channelId } = useCurrentRoute();
  const items = useListItems(guild.id, channelId);
  const density = appearance.use('density');
  const heights = useMemo(() => getRowHeights(density), [density]);
  const paddingTop = heights.listPadding + bannerHeight;
  const listRef = useRef<ListScrollerHandle>(null);

  const getHeight = useCallback(
    (row: number) => (items[row]?.type === 'category' ? heights.category : heights.channel),
    [items, heights],
  );

  const { hiddenUnread, update } = useHiddenUnread(listRef, items, getHeight, paddingTop);

  const scrollToRow = (row: number, animate: boolean) => {
    listRef.current?.scrollToIndex({ section: 0, row, animate, padding: SCROLL_PADDING });
  };

  const showUnread = () => {
    if (hiddenUnread) {
      scrollToRow(hiddenUnread.row, true);
    }
  };

  useEffect(() => {
    const row = items.findIndex(({ type, channel }) => type !== 'category' && channel.id === channelId);

    if (row >= 0) {
      scrollToRow(row, false);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when another channel is opened.
  }, [channelId]);

  const renderRow = ({ row }: { row: number }) => {
    const item = items[row];

    // The scroller can still have the rows from before a category was closed.
    if (!item) {
      return null;
    }

    const { id } = item.channel;
    const height = getHeight(row);

    switch (item.type) {
      case 'category':
        return <CategoryRow key={id} {...item} height={height} guildId={guild.id} />;

      case 'channel':
        return <ChannelRow key={id} {...item} height={height} guild={guild} isSelected={id === channelId} />;

      case 'thread':
        return <ThreadRow key={id} {...item} height={height} isSelected={id === channelId} />;
    }
  };

  return (
    <div className={styles.container}>
      <UnreadBar
        position="top"
        isShown={hiddenUnread?.position === 'top'}
        mentionCount={hiddenUnread?.mentionCount ?? 0}
        onClick={showUnread}
      />

      <ListThin
        ref={listRef}
        className={styles.scroller}
        fade
        innerTag="ul"
        innerAriaLabel="Channels"
        sections={[items.length]}
        sectionHeight={0}
        rowHeight={(_section, row) => getHeight(row ?? 0)}
        renderRow={renderRow}
        paddingTop={paddingTop}
        paddingBottom={16}
        onResize={update}
        onScroll={({ currentTarget }) => {
          update();
          onScroll(currentTarget.scrollTop);
        }}
      />

      <UnreadBar
        position="bottom"
        isShown={hiddenUnread?.position === 'bottom'}
        mentionCount={hiddenUnread?.mentionCount ?? 0}
        onClick={showUnread}
      />
    </div>
  );
};
