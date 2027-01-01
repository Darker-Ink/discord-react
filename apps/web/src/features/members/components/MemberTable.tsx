import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Text } from 'discord-mana';
import { useEffect } from 'react';
import { useMemberSearch } from '@/features/members/hooks/useMemberSearch';
import { useShowsLongDates } from '@/features/members/hooks/useShowsLongDates';
import { client } from '@/shared/lib/client';
import noMembers from '@/features/members/assets/no-members.svg';
import styles from './MemberTable.module.css';
import { MemberRow } from './table/MemberRow';
import { NewMembersNotice } from './table/NewMembersNotice';
import { TableHead } from './table/TableHead';

interface MemberTableProps {
  guild: Guild;
  isCompact: boolean;

  /** The search starts over, so its field should be empty. */
  onReset: () => void;
}

export const MemberTable = ({ guild, isCompact, onReset }: MemberTableProps) => {
  const { page, pageSize, status, total, userIds } = useMemberSearch(guild.id);
  const hasLongDates = useShowsLongDates();
  const shownIds = userIds.slice((page - 1) * pageSize, page * pageSize);
  const shownKey = shownIds.join();
  const isLoading = status === 'loading';
  const isIndexing = status === 'indexing';
  const isEmpty = !isLoading && (isIndexing || total === 0);

  useEffect(() => {
    if (shownKey) {
      void client.memberSearch.loadOrigins(guild.id, shownKey.split(',')).catch(() => undefined);
    }
  }, [guild.id, shownKey]);

  return (
    <table className={styles.table}>
      <TableHead guild={guild} userIds={shownIds} />

      <tbody className={clsx(isLoading && styles.loading)}>
        {isEmpty ? (
          <tr>
            <td colSpan={99}>
              <div className={styles.empty}>
                {!isIndexing && <img src={noMembers} alt="" width={188} height={90} />}

                <Text variant="body-md/normal" color="text-muted">
                  {intl.string(isIndexing ? t.SEARCH_GUILD_STILL_INDEXING : t.MEMBER_SAFETY_TABLE_NO_RESULTS)}
                </Text>
              </div>
            </td>
          </tr>
        ) : (
          <>
            <NewMembersNotice guildId={guild.id} onShow={onReset} />

            {shownIds.map((id) => (
              <MemberRow key={id} guild={guild} userId={id} isCompact={isCompact} hasLongDates={hasLongDates} />
            ))}
          </>
        )}
      </tbody>
    </table>
  );
};
