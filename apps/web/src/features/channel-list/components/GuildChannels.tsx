import { Permissions, type Guild } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { appearance } from '@discord-react/settings';
import { ListThin, type ListScrollerHandle } from 'discord-mana';
import { useCallback, useEffect, useRef } from 'react';
import { UnreadBar } from '@/shared/components/UnreadBar';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { useHiddenUnread } from '@/features/channel-list/hooks/useHiddenUnread';
import { useListItems } from '@/features/channel-list/hooks/useListItems';
import { getBottomPadding, getItemHeight } from '@/features/channel-list/lib/rowHeights';
import { CategoryRow } from './CategoryRow';
import { ChannelRow } from './ChannelRow';
import { Gap } from './Gap';
import { ListMenu } from './ListMenu';
import styles from './GuildChannels.module.css';
import { ShortcutRow } from './ShortcutRow';
import { ThreadRow } from './ThreadRow';
import { VoiceSummary } from './VoiceSummary';
import { VoiceUsers } from './VoiceUsers';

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
  const { can } = useGuildPermissions(guild.id);
  const listRef = useRef<ListScrollerHandle>(null);

  const getHeight = useCallback(
    (row: number) => (items[row] ? getItemHeight(items[row], density) : 0),
    [items, density],
  );

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <ListMenu guildId={guild.id} onClose={onClose} />
  ));

  const { hiddenUnread, update } = useHiddenUnread(listRef, items, getHeight, bannerHeight);

  const scrollToRow = (row: number, animate: boolean) => {
    listRef.current?.scrollToIndex({ section: 0, row, animate, padding: SCROLL_PADDING });
  };

  const showUnread = () => {
    if (hiddenUnread) {
      scrollToRow(hiddenUnread.row, true);
    }
  };

  useEffect(() => {
    const row = items.findIndex(({ type, id }) => (type === 'channel' || type === 'thread') && id === channelId);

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

    const { id } = item;
    const height = getHeight(row);

    switch (item.type) {
      case 'category':
        return <CategoryRow key={id} {...item} height={height} guildId={guild.id} />;

      case 'channel':
        return <ChannelRow key={id} {...item} height={height} guild={guild} isSelected={id === channelId} />;

      case 'thread':
        return <ThreadRow key={id} {...item} height={height} isSelected={id === channelId} />;

      case 'shortcut':
        return <ShortcutRow key={id} {...item} height={height} />;

      case 'voiceUsers':
        return <VoiceUsers key={id} {...item} height={height} guildId={guild.id} />;

      case 'voiceSummary':
        return <VoiceSummary key={id} {...item} height={height} />;

      default:
        return <Gap key={id} hasLine={item.type === 'divider'} height={height} />;
    }
  };

  return (
    <>
      <div className={styles.container} onContextMenu={openContextMenu}>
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
          innerAriaLabel={intl.string(t.CHANNELS)}
          sections={[items.length]}
          sectionHeight={0}
          rowHeight={(_section, row) => getHeight(row ?? 0)}
          renderRow={renderRow}
          paddingTop={bannerHeight}
          paddingBottom={getBottomPadding(density, can(Permissions.ManageChannels))}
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

      {contextMenu}
    </>
  );
};
