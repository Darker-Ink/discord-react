import { isVocal, Permissions, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ListNavigatorProvider, ListThin } from 'discord-mana';
import { useCallback, useEffect, useMemo } from 'react';
import { useLocation } from 'wouter';
import { useDensity } from '@/shared/hooks/useDensity';
import { UnreadBar } from '@/shared/components/UnreadBar';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { usePageShortcuts } from '@/shared/hooks/usePageShortcuts';
import { useScrollerListNavigator } from '@/shared/hooks/useScrollerListNavigator';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';
import { TaskProgress } from '@/features/server-guide/components/tasks/TaskProgress';
import { hasServerGuide } from '@/features/server-guide/lib/guideAccess';
import { SERVER_GUIDE_PAGE } from '@/features/server-guide/lib/guidePage';
import { BROWSER_PAGE } from '@/features/channel-browser/lib/pages';
import { useChannelDrag } from '@/features/channel-list/hooks/useChannelDrag';
import { useHiddenUnread } from '@/features/channel-list/hooks/useHiddenUnread';
import { useListItems } from '@/features/channel-list/hooks/useListItems';
import { getBottomPadding, getItemHeight } from '@/features/channel-list/lib/rowHeights';
import { BoostGoal } from './BoostGoal';
import { BrowseChannelsMenu } from './BrowseChannelsMenu';
import { CategoryRow } from './CategoryRow';
import { ChannelRow } from './ChannelRow';
import { Gap } from './Gap';
import { ListMenu } from './ListMenu';
import styles from './GuildChannels.module.css';
import { ShortcutRow } from './ShortcutRow';
import { ThreadRow } from './ThreadRow';
import { TitleRow } from './TitleRow';
import { VoiceBar } from './VoiceBar';
import { VoiceChannelRow } from './VoiceChannelRow';
import { VoiceSummary } from './VoiceSummary';
import { VoiceToggle } from './VoiceToggle';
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
  const [, navigate] = useLocation();
  const items = useListItems(guild.id, channelId);
  const connectedId = useClientStore('ownVoice', (state) => state.channelId);
  const density = useDensity();
  const { can } = useGuildPermissions(guild.id);

  const { navigator, listRef, setList, scrollerProps } = useScrollerListNavigator('channels', { startId: channelId });

  const getHeight = useCallback(
    (row: number) => (items[row] ? getItemHeight(items[row], density) : 0),
    [items, density],
  );

  const browseMenu = useContextMenu(({ onClose }) => <BrowseChannelsMenu guild={guild} onClose={onClose} />);

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <ListMenu guildId={guild.id} onClose={onClose} />
  ));

  const { hiddenUnread, update } = useHiddenUnread(listRef, items, getHeight, bannerHeight);

  const unpickedVoice = useMemo(() => {
    return items.flatMap((item) => (item.type === 'channel' && item.isUnpickedVoice ? item.states : []));
  }, [items]);

  const scrollToRow = (row: number, animate: boolean) => {
    listRef.current?.scrollToIndex({ section: 0, row, animate, padding: SCROLL_PADDING });
  };

  const dragProps = useChannelDrag(items, (focusedId) => {
    scrollToRow(
      items.findIndex(({ id }) => id === focusedId),
      false,
    );

    requestAnimationFrame(() => navigator.setFocus(focusedId));
  });

  const showUnread = () => {
    if (hiddenUnread) {
      scrollToRow(hiddenUnread.row, true);
    }
  };

  const clearSuggested = (channelIds: string[]) => {
    void client.readStates.clearSuggested(guild.id, channelIds);

    // The open channel leaves the list too.
    if (channelId && channelIds.includes(channelId)) {
      const next = items.find((item) => item.type === 'channel' && !channelIds.includes(item.id));

      if (next) {
        navigate(getChannelPath(guild.id, next.id));
      }
    }
  };

  useEffect(() => {
    const row = items.findIndex(({ type, id }) => (type === 'channel' || type === 'thread') && id === channelId);

    if (row >= 0) {
      scrollToRow(row, false);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when another channel is opened.
  }, [channelId]);

  // Voice channels are only in the way while going through the list, unless the user is in one.
  const reachable = items.flatMap((item) => {
    const isReachable =
      item.type === 'thread' ||
      (item.type === 'channel' && (!isVocal(item.channel) || item.id === channelId || item.id === connectedId));

    return isReachable ? [item.id] : [];
  });

  usePageShortcuts(
    [
      ...(hasServerGuide(guild) ? [getChannelPath(guild.id, SERVER_GUIDE_PAGE)] : []),
      ...reachable.map((id) => getChannelPath(guild.id, id)),
    ],
    getChannelPath(guild.id, channelId),
  );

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
        if (isVocal(item.channel)) {
          return (
            <VoiceChannelRow
              key={id}
              {...item}
              height={height}
              guild={guild}
              isSelected={id === channelId}
              openChannelId={channelId}
            />
          );
        }

        return <ChannelRow key={id} {...item} height={height} guild={guild} isSelected={id === channelId} />;

      case 'thread':
        return <ThreadRow key={id} {...item} height={height} isSelected={id === channelId} />;

      case 'shortcut':
        return (
          <ShortcutRow
            key={id}
            {...item}
            height={height}
            isSelected={channelId !== null && item.pages?.includes(channelId) === true}
            onContextMenu={item.pages?.includes(BROWSER_PAGE) ? browseMenu.openContextMenu : undefined}
          />
        );

      case 'taskProgress':
        return <TaskProgress key={id} guildId={guild.id} height={height} />;

      case 'boostGoal':
        return <BoostGoal key={id} guild={guild} height={height} />;

      case 'voiceUsers':
        return <VoiceUsers key={id} {...item} height={height} guildId={guild.id} />;

      case 'voiceSummary':
        return <VoiceSummary key={id} {...item} height={height} />;

      case 'voiceToggle':
        return <VoiceToggle key={id} {...item} height={height} guildId={guild.id} />;

      case 'title':
        return <TitleRow key={id} {...item} height={height} onClear={clearSuggested} />;

      default:
        return <Gap key={id} hasLine={item.type === 'divider'} height={height} />;
    }
  };

  return (
    <>
      <div className={styles.container} onContextMenu={openContextMenu} {...dragProps}>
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
            renderRow={renderRow}
            paddingTop={bannerHeight}
            paddingBottom={getBottomPadding(density, can(Permissions.ManageChannels))}
            onResize={update}
            onScroll={({ currentTarget }) => {
              update();
              onScroll(currentTarget.scrollTop);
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

      {contextMenu}
      {browseMenu.contextMenu}
    </>
  );
};
