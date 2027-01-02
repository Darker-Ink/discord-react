import type { Guild, JoinRequestStatus } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { AdvancedScrollerThin, GroupIcon, HeaderBar } from 'discord-mana';
import { useId, useState, type UIEvent } from 'react';
import { ModViewPanel, useCanOpenModView, useModView } from '@/features/mod-view';
import { useApplications } from '@/features/members/hooks/useApplications';
import { canReviewApplications, closeApplication } from '@/features/members/lib/applications';
import { useGuild } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { client } from '@/shared/lib/client';
import { ApplicationPanel } from './applications/ApplicationPanel';
import { ApplicationTable } from './applications/ApplicationTable';
import { ApplicationTabs, type MembersTab } from './applications/ApplicationTabs';
import styles from './MembersScreen.module.css';
import { MemberTableView } from './MemberTableView';
import { RaidNotice } from './RaidNotice';
import { SelectionBar } from './SelectionBar';

/** The next ones load this far from the end. */
const LOAD_DISTANCE = 200;

const MembersPage = ({ guild }: { guild: Guild }) => (
  <AdvancedScrollerThin orientation="vertical">
    <div className={styles.content}>
      <RaidNotice guild={guild} />
      <MemberTableView guild={guild} />
    </div>
  </AdvancedScrollerThin>
);

const ApplicationsPage = ({ guild, status }: { guild: Guild; status: JoinRequestStatus }) => {
  const applications = useApplications(guild.id, status);

  const handleScroll = ({ currentTarget: { scrollHeight, scrollTop, offsetHeight } }: UIEvent<HTMLElement>) => {
    if (scrollHeight - scrollTop - offsetHeight < LOAD_DISTANCE) {
      applications.loadMore();
    }
  };

  return (
    <AdvancedScrollerThin orientation="vertical" onScroll={handleScroll}>
      <div className={styles.content}>
        <ApplicationTable guild={guild} status={status} {...applications} />
      </div>
    </AdvancedScrollerThin>
  );
};

/** Everyone in a server and everyone who wants to get in, for its moderators. */
export const MembersScreen = ({ guildId }: { guildId: string }) => {
  const guild = useGuild(guildId);
  const { can } = useGuildPermissions(guildId);
  const canReview = Boolean(guild && canReviewApplications(guild, can));
  const canOpenModView = useCanOpenModView(guildId);
  const hasPanel = useModView(guildId) !== undefined;
  const panelId = useId();
  const title = intl.string(t.MEMBER_SAFETY_CHANNEL_TITLE);

  const [pickedTab, setPickedTab] = useState<MembersTab>(() => {
    return client.stores.applicants.getState().pendingCounts[guildId] ? 'SUBMITTED' : 'MEMBERS';
  });

  const tab = canReview ? pickedTab : 'MEMBERS';

  usePageTitle({ location: guild?.name, subsection: title });

  const selectTab = (next: MembersTab) => {
    setPickedTab(next);
    closeApplication(guildId);
  };

  return (
    guild && (
      <>
        <main className={clsx(styles.screen, hasPanel && styles.hasPanel)} aria-label={title}>
          <HeaderBar keepToastsBelow className={styles.header}>
            <HeaderBar.ChannelIcon icon={GroupIcon} aria-hidden />
            <HeaderBar.Title>{title}</HeaderBar.Title>
            {canReview && <ApplicationTabs guild={guild} panelId={panelId} selectedId={tab} onSelect={selectTab} />}
          </HeaderBar>

          <div id={panelId} className={styles.page} role={canReview ? 'tabpanel' : undefined}>
            {tab === 'MEMBERS' ? <MembersPage guild={guild} /> : <ApplicationsPage guild={guild} status={tab} />}
          </div>

          <SelectionBar guildId={guildId} />
        </main>

        {hasPanel ? (
          <ModViewPanel guildId={guildId} />
        ) : (
          canOpenModView && tab !== 'MEMBERS' && <ApplicationPanel guildId={guildId} />
        )}
      </>
    )
  );
};
