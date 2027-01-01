import { Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import { Fragment } from 'react';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { ActivityFeedSection } from './components/ActivityFeedSection';
import { InactiveSection } from './components/InactiveSection';
import { NotificationsSection } from './components/NotificationsSection';
import { SystemMessagesSection } from './components/SystemMessagesSection';
import { WidgetSection } from './components/WidgetSection';
import styles from './EngagementPage.module.css';
import { engagementDraft } from './lib/engagementValues';

const SECTIONS = [SystemMessagesSection, ActivityFeedSection, NotificationsSection, InactiveSection];

export const EngagementPage = () => {
  const guild = useOpenGuild();
  const values = engagementDraft.useValues(guild);
  const canManage = useGuildPermissions(guild.id).can(Permissions.ManageGuild);

  return (
    <main className={styles.page}>
      <div>
        <Heading variant="heading-lg/semibold" color="text-strong">
          {intl.string(t.GUILD_SETTINGS_ENGAGEMENT)}
        </Heading>

        <Text tag="p" variant="body-sm/medium" color="text-default" className={styles.description}>
          {intl.string(t.GUILD_SETTINGS_ENGAGEMENT_DESCRIPTION)}
        </Text>
      </div>

      {SECTIONS.map((Section, index) => (
        <Fragment key={index}>
          {index > 0 && <div className={styles.divider} />}
          <Section guild={guild} values={values} disabled={!canManage} />
        </Fragment>
      ))}

      {canManage && (
        <>
          <div className={styles.divider} />
          <WidgetSection guildId={guild.id} />
        </>
      )}
    </main>
  );
};
