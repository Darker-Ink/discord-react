import {
  getOverride,
  isOptedIn,
  type Channel,
  type ChannelGroup,
  type ChannelUnreadState,
  type GuildSettings,
} from '@discord-react/core';

export interface CategoryItem {
  type: 'category';
  channel: Channel;
  isCollapsed: boolean;
  isMuted: boolean;
}

export interface ChannelItem extends ChannelUnreadState {
  type: 'channel';
  channel: Channel;
}

export interface ThreadItem extends ChannelUnreadState {
  type: 'thread';
  channel: Channel;

  /** The line to the channel ends here. */
  isLast: boolean;
}

export type ListItem = CategoryItem | ChannelItem | ThreadItem;

export interface ListItemsOptions {
  groups: ChannelGroup[];

  /** Channel id to the threads under it. */
  threads: Map<string | null | undefined, Channel[]>;

  unreads: Map<string, ChannelUnreadState>;
  settings: GuildSettings | undefined;
  selectedId: string | null;
}

const NO_UNREAD: ChannelUnreadState = { isUnread: false, mentionCount: 0, isMuted: false };

/** The rows of the channel list from top to bottom, without the ones that are hidden. */
export const createListItems = ({ groups, threads, unreads, settings, selectedId }: ListItemsOptions): ListItem[] => {
  const getUnread = (channel: Channel) => unreads.get(channel.id) ?? NO_UNREAD;

  /** These are never hidden. */
  const isImportant = (channel: Channel) => channel.id === selectedId || getUnread(channel).mentionCount > 0;

  const isShown = (channel: Channel) => {
    const isHiddenByMute = settings?.hide_muted_channels && getUnread(channel).isMuted;

    return isImportant(channel) || (isOptedIn(channel, settings) && !isHiddenByMute);
  };

  const staysWhenCollapsed = (channel: Channel) => {
    const { isUnread, isMuted } = getUnread(channel);

    return isImportant(channel) || (isUnread && !isMuted);
  };

  const createChannelItems = (channel: Channel, isCollapsed: boolean): ListItem[] => {
    const isKept = (item: Channel) => isShown(item) && (!isCollapsed || staysWhenCollapsed(item));
    const shownThreads = (threads.get(channel.id) ?? []).filter(isKept);

    if (shownThreads.length === 0 && !isKept(channel)) {
      return [];
    }

    return [
      { type: 'channel', channel, ...getUnread(channel) },

      ...shownThreads.map((thread, index): ThreadItem => {
        return { type: 'thread', channel: thread, isLast: index === shownThreads.length - 1, ...getUnread(thread) };
      }),
    ];
  };

  return groups.flatMap(({ category, channels }) => {
    if (!category) {
      return channels.flatMap((channel) => createChannelItems(channel, false));
    }

    const isCollapsed = getOverride(settings, category.id)?.collapsed ?? false;
    const items = channels.flatMap((channel) => createChannelItems(channel, isCollapsed));

    // Without channels there's nothing to open it for, unless they're only hidden because it's closed.
    if (channels.length > 0 && !channels.some(isShown)) {
      return items;
    }

    return [{ type: 'category', channel: category, isCollapsed, isMuted: getUnread(category).isMuted }, ...items];
  });
};
