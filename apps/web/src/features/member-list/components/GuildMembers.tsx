import { getMemberListId, getShownOwnerId, type Channel, type Guild } from '@discord-react/core';
import { ListNavigatorProvider, ListThin, MembersGroup, MembersGroupIds, type ListScrollerHandle } from 'discord-mana';
import { useEffect, useMemo } from 'react';
import { useMemberNavigator } from '@/features/member-list/hooks/useMemberNavigator';
import { useVisibleRanges } from '@/features/member-list/hooks/useVisibleRanges';
import { getRowHeight, HEADER_HEIGHT } from '@/features/member-list/lib/rowHeights';
import { getSections } from '@/features/member-list/lib/sections';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './MemberList.module.css';
import { MemberRow } from './MemberRow';

interface GuildMembersProps {
  guild: Guild;

  /** Not a thread, but the channel it's in. */
  channel: Channel;
}

/** Everyone who can see the channel, by role. */
export const GuildMembers = ({ guild, channel }: GuildMembersProps) => {
  const ownerId = getShownOwnerId(guild);
  const listId = getMemberListId(guild, channel);
  const list = useClientStore('memberLists', ({ lists }) => lists[guild.id]?.[listId]);
  const { navigator, scrollerRef, scrollerProps } = useMemberNavigator<ListScrollerHandle>(channel.id, Boolean(list));
  const sections = useMemo(() => getSections(list?.groups ?? [], guild), [list?.groups, guild]);
  const getUserId = (section: number, row: number) => list?.rows[(sections[section]?.firstRow ?? 0) + row];

  const heights = useClientStore('presences', ({ presences }) => {
    return list?.rows.map((id) => getRowHeight(presences[id ?? '']));
  });

  const updateRanges = useVisibleRanges(channel.id, scrollerRef, sections);

  useEffect(updateRanges, [updateRanges, sections]);

  if (sections.length === 0) {
    return <MembersGroup id={MembersGroupIds.UNKNOWN} title="" className={styles.header} />;
  }

  return (
    <ListNavigatorProvider navigator={navigator}>
      <ListThin
        {...scrollerProps}
        key={listId}
        className={styles.scroller}
        aria-label="Members"
        fade
        sections={sections.map(({ count }) => count)}
        sectionHeight={HEADER_HEIGHT}
        rowHeight={(section, row = 0) => {
          return heights?.[(sections[section]?.firstRow ?? 0) + row] ?? getRowHeight(undefined);
        }}
        onScroll={updateRanges}
        onResize={updateRanges}
        renderSection={({ section }) => {
          const group = sections[section];

          return (
            group && (
              <MembersGroup
                key={`group-${group.id}`}
                id={group.id}
                title={group.title}
                count={group.count}
                role={guild.roles[group.id]}
                guildId={guild.id}
                className={styles.header}
              />
            )
          );
        }}
        renderRow={({ section, row, rowIndex }) => {
          const userId = getUserId(section, row);

          return (
            <MemberRow
              key={userId ?? `loading-${section}-${row}`}
              userId={userId}
              channelId={channel.id}
              guildId={guild.id}
              isOwner={userId === ownerId}
              index={rowIndex}
            />
          );
        }}
      />
    </ListNavigatorProvider>
  );
};
