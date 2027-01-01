import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading } from 'discord-mana';
import { ModViewIcon } from '@/features/mod-view/components/ModViewIcon';
import { PageBody } from '@/features/mod-view/components/PageBody';
import { PageHeader } from '@/features/mod-view/components/ModPageHeader';
import { useMemberLog } from '@/features/mod-view/hooks/useMemberLog';
import { useMessageCounts } from '@/features/mod-view/hooks/useMessageCounts';
import { useMember } from '@/shared/hooks/useEntities';
import { AccountInfo } from './AccountInfo';
import { InfoRoles } from './InfoRoles';
import { ModPermissions } from './ModPermissions';
import { RefreshButton } from './RefreshButton';
import { ServerActivity } from './ServerActivity';
import { Signals } from './Signals';
import styles from './InfoPage.module.css';

interface InfoPageProps {
  guild: Guild;
  userId: string;

  /** Loads the member and their profile again. */
  onReload: () => Promise<unknown>;

  onClose: () => void;
}

/** The overview of someone in a server. */
export const InfoPage = ({ guild, userId, onReload, onClose }: InfoPageProps) => {
  const member = useMember(guild.id, userId);
  const { counts, refresh: refreshCounts } = useMessageCounts(guild.id, userId);
  const log = useMemberLog(guild, userId);

  return (
    <>
      <PageHeader
        onLeave={onClose}
        title={
          <div className={styles.title}>
            <ModViewIcon />
            <Heading variant="heading-sm/semibold">{intl.string(t.GUILD_MEMBER_MOD_VIEW)}</Heading>
          </div>
        }
        actions={<RefreshButton onRefresh={() => Promise.all([onReload(), refreshCounts(), log.refresh()])} />}
      />

      <PageBody>
        {member && <Signals member={member} />}

        <ServerActivity
          guildId={guild.id}
          userId={userId}
          counts={counts}
          onRetry={() => void refreshCounts()}
          log={{ count: log.entries.length, isLoading: log.isLoading, hasError: log.hasError }}
        />

        {member && <ModPermissions guild={guild} member={member} />}
        {member && <InfoRoles guild={guild} member={member} />}
        <AccountInfo guild={guild} userId={userId} member={member} />
      </PageBody>
    </>
  );
};
