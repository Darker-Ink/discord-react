import type { Guild } from '@discord/core';
import { AdvancedScrollerThin } from 'discord-mana';
import { useState } from 'react';
import { useMemberSearch, useOpenMemberSearch } from '@/features/members/hooks/useMemberSearch';
import { MemberTable } from './MemberTable';
import styles from './MemberTableView.module.css';
import { PageBar } from './PageBar';
import { TableSearch } from './TableSearch';

interface MemberTableViewProps {
  guild: Guild;
  isCompact?: boolean;
}

/** Everyone in a server, with search, filters and pages. */
export const MemberTableView = ({ guild, isCompact = false }: MemberTableViewProps) => {
  const { status } = useMemberSearch(guild.id);
  const [resetCount, setResetCount] = useState(0);

  useOpenMemberSearch(guild.id);

  return (
    <div className={styles.view}>
      <AdvancedScrollerThin className={styles.scroller} orientation="horizontal">
        <TableSearch key={resetCount} guild={guild} />
        <div className={styles.progress}>{status === 'loading' && <div className={styles.progressBar} />}</div>
        <MemberTable guild={guild} isCompact={isCompact} onReset={() => setResetCount((count) => count + 1)} />
        {status !== 'indexing' && <PageBar guildId={guild.id} />}
      </AdvancedScrollerThin>
    </div>
  );
};
