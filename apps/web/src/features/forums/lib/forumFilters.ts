import { ChannelType, type Channel, type ForumFilter } from '@discord-react/core';
import { ForumLayout } from 'discord-mana';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';
import { client } from '@/shared/lib/client';

export interface ForumOptions extends ForumFilter {
  layout: ForumLayout;
}

/** What the user picked in forums since the app started, by channel id. */
export const forumFilterStore = createStore<Record<string, Partial<ForumOptions>>>()(() => ({}));

const getDefaultLayout = ({ type, default_forum_layout: layout }: Channel): ForumLayout => {
  return type === ChannelType.GuildMedia || layout === ForumLayout.GRID ? ForumLayout.GRID : ForumLayout.LIST;
};

export const getDefaultOptions = (forum: Channel): ForumOptions => ({
  ...client.forums.getDefaultFilter(forum),
  layout: getDefaultLayout(forum),
});

export const changeForumOptions = (forumId: string, changes: Partial<ForumOptions>) => {
  forumFilterStore.setState((forums) => ({ [forumId]: { ...forums[forumId], ...changes } }));
};

/** Brings back how the forum sorts and shows its posts by itself. The tags that were picked stay. */
export const resetForumOptions = (forum: Channel) => {
  const { sortOrder, layout, tagMatch } = getDefaultOptions(forum);

  changeForumOptions(forum.id, { sortOrder, layout, tagMatch });
};

clearOnLogout(forumFilterStore);
