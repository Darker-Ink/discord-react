import { ChannelType, type Channel, type Guild } from '@discord-react/core';
import { ListNavigatorProvider, MembersGroup, MembersGroupIds, type ListScrollerHandle } from 'discord-mana';
import { useEffect, useMemo } from 'react';
import { useMemberNavigator } from '@/features/member-list/hooks/useMemberNavigator';
import { ROW_HEIGHT } from '@/features/member-list/lib/rowHeights';
import { getSections } from '@/features/member-list/lib/sections';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import styles from './MemberList.module.css';
import { NoThreadMembers } from './NoThreadMembers';
import { PrivateThreadNote } from './PrivateThreadNote';
import { SectionList } from './SectionList';

/** The space that Discord keeps for it. */
const NOTE_HEIGHT = 80;

const useThreadMembers = ({ id }: Channel) => {
  useEffect(() => client.subscriptions.showMembers(id), [id]);

  return useClientStore('threadMemberLists', ({ lists }) => lists[id]);
};

/** The people who joined a thread, by role. */
export const ThreadMembers = ({ guild, thread }: { guild: Guild; thread: Channel }) => {
  const list = useThreadMembers(thread);
  const { navigator, scrollerProps } = useMemberNavigator<ListScrollerHandle>(thread.id, Boolean(list));
  const sections = useMemo(() => getSections(list?.groups ?? [], guild), [list?.groups, guild]);
  const hasNote = (section: number) => thread.type === ChannelType.PrivateThread && section === sections.length - 1;

  if (!list) {
    return <MembersGroup id={MembersGroupIds.UNKNOWN} title="" className={styles.header} />;
  }

  if (sections.length === 0) {
    return <NoThreadMembers thread={thread} />;
  }

  return (
    <ListNavigatorProvider navigator={navigator}>
      <SectionList
        {...scrollerProps}
        key={thread.id}
        guild={guild}
        channelId={thread.id}
        list={list}
        sections={sections}
        getRowHeight={() => ROW_HEIGHT}
        footerHeight={(section) => (hasNote(section) ? NOTE_HEIGHT : 0)}
        renderFooter={({ section }) => hasNote(section) && <PrivateThreadNote key="note" />}
      />
    </ListNavigatorProvider>
  );
};
