import { getText, intl, t } from '@discord/i18n';
import { GuildFeature } from 'discord-api-types/v10';
import { Heading, Text } from 'discord-mana';
import { DiscoveryBanner } from '@/features/discovery/components/DiscoveryBanner';
import { DiscoveryPanel } from '@/features/discovery/components/DiscoveryPanel';
import { ServerCard } from '@/features/discovery/components/servers/ServerCard';
import gridStyles from '@/features/discovery/components/servers/ServerGrid.module.css';
import type { ServerTab } from '@/features/discovery/lib/serverTabs';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './HubsTab.module.css';
import { JoinHubCard } from './JoinHubCard';

interface HubsTabProps {
  tab: ServerTab;
  onScroll: (scrollTop: number) => void;
}

/** The hubs of schools that the user is in. Others can't be looked for, only joined with a school's email address. */
export const HubsTab = ({ tab, onScroll }: HubsTabProps) => {
  const hubs = useClientStore('guilds', ({ guilds }) =>
    Object.values(guilds).filter(({ features }) => features.includes(GuildFeature.Hub)),
  );

  return (
    <DiscoveryPanel
      id="servers-hubs"
      banner={<DiscoveryBanner title={getText(tab.title)} description={getText(tab.description)} />}
      onScroll={onScroll}
    >
      {hubs.length > 0 && (
        <Heading className={gridStyles.title} variant="heading-lg/semibold" color="text-strong">
          {intl.string(t.YOUR_HUB)}
        </Heading>
      )}

      <div className={gridStyles.grid}>
        {hubs.map(({ id, name, icon, description, features, discovery_splash: splash }) => (
          <ServerCard key={id} guild={{ id, name, icon, description, features, discovery_splash: splash }} isHub />
        ))}

        <JoinHubCard hasHub={hubs.length > 0} />
      </div>

      <div className={styles.notes}>
        <Text className={styles.note} variant="body-sm/medium" color="text-default">
          {intl.string(t.MOBILE_HUB_EMAIL_CONNECTION_SIDEBAR_DESCRIPTION_2)}
        </Text>

        <Text className={styles.note} variant="body-sm/medium" color="text-default">
          {intl.string(t.MOBILE_HUB_EMAIL_CONNECTION_SIDEBAR_DESCRIPTION_4)}
        </Text>
      </div>
    </DiscoveryPanel>
  );
};
