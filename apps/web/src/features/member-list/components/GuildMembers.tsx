import { getMemberListId, type Channel, type Guild } from '@discord-react/core';
import { ListNavigatorProvider, MembersGroup, MembersGroupIds, type ListScrollerHandle } from 'discord-mana';
import { useEffect, useMemo } from 'react';
import { useMemberNavigator } from '@/features/member-list/hooks/useMemberNavigator';
import { useVisibleRanges } from '@/features/member-list/hooks/useVisibleRanges';
import { getRowHeight } from '@/features/member-list/lib/rowHeights';
import { getSections } from '@/features/member-list/lib/sections';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './MemberList.module.css';
import { SectionList } from './SectionList';

interface GuildMembersProps {
  guild: Guild;

  /** Not a thread, but the channel it's in. */
  channel: Channel;
}

/** Everyone who can see the channel, by role. */
export const GuildMembers = ({ guild, channel }: GuildMembersProps) => {
  const listId = getMemberListId(guild, channel);
  const list = useClientStore('memberLists', ({ lists }) => lists[guild.id]?.[listId]);
  const { navigator, scrollerRef, scrollerProps } = useMemberNavigator<ListScrollerHandle>(channel.id, Boolean(list));
  const sections = useMemo(() => getSections(list?.groups ?? [], guild), [list?.groups, guild]);

  const heights = useClientStore('presences', ({ presences }) => {
    return list?.rows.map((id) => getRowHeight(presences[id ?? '']));
  });

  const updateRanges = useVisibleRanges(channel.id, scrollerRef, sections);

  useEffect(updateRanges, [updateRanges, sections]);

  if (!list || sections.length === 0) {
    return <MembersGroup id={MembersGroupIds.UNKNOWN} title="" className={styles.header} />;
  }

  return (
    <ListNavigatorProvider navigator={navigator}>
      <SectionList
        {...scrollerProps}
        key={listId}
        guild={guild}
        channelId={channel.id}
        list={list}
        sections={sections}
        getRowHeight={(row) => heights?.[row] ?? getRowHeight(undefined)}
        onScroll={updateRanges}
        onResize={updateRanges}
      />
    </ListNavigatorProvider>
  );
};
