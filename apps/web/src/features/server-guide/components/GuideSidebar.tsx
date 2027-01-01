import { intl, t } from '@discord/i18n';
import { Card, getGuildProfileRecord, GuildProfile, Heading } from 'discord-mana';
import { useEffect } from 'react';
import { useGuide } from '@/features/server-guide/hooks/useGuide';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import styles from './GuideSidebar.module.css';
import { SmallResource } from './resources/SmallResource';

interface GuideSidebarProps {
  guildId: string;
  hasResources: boolean;
}

/** The column on the right: what the server is, and for new members the rest of the guide. */
export const GuideSidebar = ({ guildId, hasResources }: GuideSidebarProps) => {
  const { resources } = useGuide(guildId);
  const profile = useClientStore('guildProfiles', ({ profiles }) => profiles[guildId]?.value);

  useEffect(() => void client.joining.loadProfile(guildId), [guildId]);

  return (
    <aside className={styles.sidebar}>
      {profile && (
        <GuildProfile
          profile={getGuildProfileRecord(profile as Parameters<typeof getGuildProfileRecord>[0])}
          disableCTA
          disableGuildNameClick
        />
      )}

      {hasResources && resources.length > 0 && (
        <Card className={styles.card}>
          <Heading className={styles.title} variant="heading-sm/semibold" color="text-strong">
            {intl.string(t.GUILD_HOME_RESOURCES)}
          </Heading>

          <div className={styles.resources}>
            {resources.map((resource) => (
              <SmallResource key={resource.channel_id} resource={resource} guildId={guildId} />
            ))}
          </div>
        </Card>
      )}
    </aside>
  );
};
