import { isVocal, type Guild } from '@discord/core';
import { useLocation } from 'wouter';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { usePageShortcuts } from '@/shared/hooks/usePageShortcuts';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';
import { TaskProgress } from '@/features/server-guide/components/tasks/TaskProgress';
import { hasServerGuide } from '@/features/server-guide/lib/guideAccess';
import { SERVER_GUIDE_PAGE } from '@/features/server-guide/lib/guidePage';
import { BROWSER_PAGE } from '@/features/channel-browser/lib/pages';
import { useListItems } from '@/features/channel-list/hooks/useListItems';
import type { ListItem, ShortcutItem } from '@/features/channel-list/lib/listItems';
import { getReachableIds } from '@/features/channel-list/lib/reachableIds';
import { BoostGoal } from './BoostGoal';
import { BrowseChannelsMenu } from './BrowseChannelsMenu';
import { CategoryRow } from './CategoryRow';
import { ChannelRow } from './ChannelRow';
import { ChannelScroller } from './ChannelScroller';
import { EventsMenu } from './EventsMenu';
import { Gap } from './Gap';
import { ListMenu } from './ListMenu';
import { ShortcutRow } from './ShortcutRow';
import { ThreadRow } from './ThreadRow';
import { TitleRow } from './TitleRow';
import { VoiceChannelRow } from './VoiceChannelRow';
import { VoiceSummary } from './VoiceSummary';
import { VoiceToggle } from './VoiceToggle';
import { VoiceUsers } from './VoiceUsers';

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

  const browseMenu = useContextMenu(({ onClose }) => <BrowseChannelsMenu guild={guild} onClose={onClose} />);

  const eventsMenu = useContextMenu(({ onClose }) => <EventsMenu guildId={guild.id} onClose={onClose} />);

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <ListMenu guildId={guild.id} onClose={onClose} />
  ));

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

  const reachable = getReachableIds(items, channelId, connectedId);

  usePageShortcuts(
    [
      ...(hasServerGuide(guild) ? [getChannelPath(guild.id, SERVER_GUIDE_PAGE)] : []),
      ...reachable.map((id) => getChannelPath(guild.id, id)),
    ],
    getChannelPath(guild.id, channelId),
  );

  const getShortcutMenu = ({ id, pages }: ShortcutItem) => {
    if (id === 'events') {
      return eventsMenu.openContextMenu;
    }

    return pages?.includes(BROWSER_PAGE) ? browseMenu.openContextMenu : undefined;
  };

  const renderRow = (item: ListItem, height: number) => {
    const { id } = item;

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
            onContextMenu={getShortcutMenu(item)}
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
      <ChannelScroller
        items={items}
        selectedId={channelId}
        renderRow={renderRow}
        paddingTop={bannerHeight}
        onContextMenu={openContextMenu}
        onScroll={onScroll}
      />

      {contextMenu}
      {browseMenu.contextMenu}
      {eventsMenu.contextMenu}
    </>
  );
};
