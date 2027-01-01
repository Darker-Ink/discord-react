import { getShownOwnerId, type Guild, type MemberList } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { ListThin, MembersGroup, type ListScrollerHandle, type ListScrollerProps } from 'discord-mana';
import type { Ref } from 'react';
import { HEADER_HEIGHT } from '@/features/member-list/lib/rowHeights';
import type { MemberSection } from '@/features/member-list/lib/sections';
import styles from './MemberList.module.css';
import { MemberRow } from './MemberRow';

interface SectionListProps extends Pick<
  ListScrollerProps,
  'onScroll' | 'onResize' | 'footerHeight' | 'renderFooter' | 'onKeyDown' | 'tabIndex' | 'role'
> {
  ref: Ref<ListScrollerHandle>;
  guild: Guild;
  channelId: string;
  list: MemberList;
  sections: MemberSection[];

  /** `row` is the one in the list, with all the headers counted. */
  getRowHeight: (row: number) => number;
}

/** The people of a server in groups, with a header over each. */
export const SectionList = ({
  guild,
  channelId,
  list: { rows },
  sections,
  getRowHeight,
  ...scrollerProps
}: SectionListProps) => {
  const ownerId = getShownOwnerId(guild);
  const getListRow = (section: number, row: number) => (sections[section]?.firstRow ?? 0) + row;

  return (
    <ListThin
      {...scrollerProps}
      className={styles.scroller}
      aria-label={intl.string(t.MEMBERS)}
      fade
      sections={sections.map(({ count }) => count)}
      sectionHeight={HEADER_HEIGHT}
      rowHeight={(section, row = 0) => getRowHeight(getListRow(section, row))}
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
        const userId = rows[getListRow(section, row)];

        return (
          <MemberRow
            key={userId ?? `loading-${section}-${row}`}
            userId={userId}
            channelId={channelId}
            guildId={guild.id}
            isOwner={userId === ownerId}
            index={rowIndex}
          />
        );
      }}
    />
  );
};
