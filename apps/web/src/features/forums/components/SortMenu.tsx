import { ChannelType, ForumSortOrder, ForumTagMatch, type Channel } from '@discord-react/core';
import { getText, intl, t, type TextSource } from '@discord-react/intl';
import { ForumLayout, Menu, MenuGroup, MenuItem, MenuRadioItem } from 'discord-mana';
import { useForumOptions } from '@/features/forums/hooks/useForumOptions';
import { changeForumOptions, resetForumOptions } from '@/features/forums/lib/forumFilters';

interface SortMenuProps {
  forum: Channel;
  onClose: () => void;
}

interface Option<Value> {
  value: Value;
  label: TextSource;
}

const SORT_ORDERS: Option<ForumSortOrder>[] = [
  { value: ForumSortOrder.LatestActivity, label: t.FORUM_CHANNEL_SORT_BY_RECENTLY_ACTIVE },
  { value: ForumSortOrder.CreationDate, label: t.FORUM_CHANNEL_SORT_BY_DATE_POSTED },
];

const LAYOUTS: Option<ForumLayout>[] = [
  { value: ForumLayout.LIST, label: t.FORUM_CHANNEL_VIEW_AS_LIST },
  { value: ForumLayout.GRID, label: t.FORUM_CHANNEL_VIEW_AS_GRID },
];

const TAG_MATCHES: Option<ForumTagMatch>[] = [
  { value: ForumTagMatch.Some, label: t.FORUM_CHANNEL_TAG_MATCH_SOME },
  { value: ForumTagMatch.All, label: t.FORUM_CHANNEL_TAG_MATCH_ALL },
];

const renderOptions = <Value extends string | number>(
  group: string,
  options: Option<Value>[],
  picked: Value,
  onPick: (value: Value) => void,
) => {
  return options.map(({ value, label }) => (
    <MenuRadioItem
      key={value}
      id={`${group}-${value}`}
      group={group}
      label={getText(label)}
      checked={value === picked}
      action={() => onPick(value)}
    />
  ));
};

/** How the posts are sorted and shown, and how the tags filter them. */
export const SortMenu = ({ forum, onClose }: SortMenuProps) => {
  const { id, available_tags: tags = [] } = forum;
  const { sortOrder, layout, tagMatch } = useForumOptions(forum);
  const isMedia = forum.type === ChannelType.GuildMedia;

  return (
    <Menu
      navId="sort-and-view"
      aria-label={intl.string(isMedia ? t.MEDIA_CHANNEL_SORT_A11Y_LABEL : t.FORUM_SORT_AND_VIEW_AY11_LABEL)}
      hideScroller
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup label={intl.string(t.FORUM_CHANNEL_SORT_BY)}>
        {renderOptions('sort-by', SORT_ORDERS, sortOrder, (value) => changeForumOptions(id, { sortOrder: value }))}
      </MenuGroup>

      {!isMedia && (
        <MenuGroup label={intl.string(t.FORUM_CHANNEL_VIEW_AS)}>
          {renderOptions('view-as', LAYOUTS, layout, (value) => changeForumOptions(id, { layout: value }))}
        </MenuGroup>
      )}

      {tags.length > 0 && (
        <MenuGroup label={intl.string(t.FORUM_CHANNEL_TAG_FILTERING)}>
          {renderOptions('tag-match', TAG_MATCHES, tagMatch, (value) => changeForumOptions(id, { tagMatch: value }))}
        </MenuGroup>
      )}

      <MenuGroup>
        <MenuItem
          id="reset-all"
          label={intl.string(t.FORUM_CHANNEL_RESET_ALL)}
          action={() => resetForumOptions(forum)}
        />
      </MenuGroup>
    </Menu>
  );
};
