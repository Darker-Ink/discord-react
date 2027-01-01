import { intl, t } from '@discord/i18n';
import { AdvancedScrollerAuto, Heading } from 'discord-mana';
import { MemberTableView, RaidNotice, SelectionBar } from '@/features/members';
import { closeModView, ModViewPanel, useModView } from '@/features/mod-view';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import styles from './MembersPage.module.css';

/** For servers without the page in their channel list. */
export const MembersPage = () => {
  const guild = useOpenGuild();
  const hasPanel = useModView(guild.id) !== undefined;

  return (
    <div className={styles.page}>
      <AdvancedScrollerAuto className={styles.scroller}>
        <div className={styles.content}>
          <Heading className={styles.title} variant="heading-lg/semibold">
            {intl.string(t.GUILD_SETTINGS_MEMBERS_SERVER_MEMBERS)}
          </Heading>

          <div className={styles.table}>
            <RaidNotice guild={guild} />
            <MemberTableView isCompact guild={guild} />
          </div>
        </div>
      </AdvancedScrollerAuto>

      <SelectionBar guildId={guild.id} />

      {hasPanel && (
        <>
          <div className={styles.backdrop} onClick={() => closeModView(guild.id)} />

          <div className={styles.panel}>
            <ModViewPanel guildId={guild.id} />
          </div>
        </>
      )}
    </div>
  );
};
