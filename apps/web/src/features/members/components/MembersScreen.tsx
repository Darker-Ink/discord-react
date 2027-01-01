import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { AdvancedScrollerThin, GroupIcon, HeaderBar } from 'discord-mana';
import { ModViewPanel, useModView } from '@/features/mod-view';
import { useGuild } from '@/shared/hooks/useEntities';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import styles from './MembersScreen.module.css';
import { MemberTableView } from './MemberTableView';
import { RaidNotice } from './RaidNotice';
import { SelectionBar } from './SelectionBar';

/** Everyone in a server, for its moderators. */
export const MembersScreen = ({ guildId }: { guildId: string }) => {
  const guild = useGuild(guildId);
  const hasPanel = useModView(guildId) !== undefined;
  const title = intl.string(t.MEMBER_SAFETY_CHANNEL_TITLE);

  usePageTitle({ location: guild?.name, subsection: title });

  return (
    guild && (
      <>
        <main className={clsx(styles.screen, hasPanel && styles.hasPanel)} aria-label={title}>
          <HeaderBar keepToastsBelow className={styles.header}>
            <HeaderBar.ChannelIcon icon={GroupIcon} aria-hidden />
            <HeaderBar.Title>{title}</HeaderBar.Title>
          </HeaderBar>

          <AdvancedScrollerThin orientation="vertical">
            <div className={styles.content}>
              <RaidNotice guild={guild} />
              <MemberTableView guild={guild} />
            </div>
          </AdvancedScrollerThin>

          <SelectionBar guildId={guildId} />
        </main>

        {hasPanel && <ModViewPanel guildId={guildId} />}
      </>
    )
  );
};
