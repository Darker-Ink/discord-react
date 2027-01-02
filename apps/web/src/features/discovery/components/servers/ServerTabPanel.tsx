import { getText } from '@discord/i18n';
import { Heading } from 'discord-mana';
import { useEffect } from 'react';
import { DiscoveryBanner } from '@/features/discovery/components/DiscoveryBanner';
import { DiscoveryPanel } from '@/features/discovery/components/DiscoveryPanel';
import { loadTabServers, useTabServers } from '@/features/discovery/lib/serverLists';
import type { ServerTab } from '@/features/discovery/lib/serverTabs';
import { ServerCard } from './ServerCard';
import { ServerCardPlaceholder } from './ServerCardPlaceholder';
import styles from './ServerGrid.module.css';

const PLACEHOLDER_COUNT = 30;

interface ServerTabPanelProps {
  tab: ServerTab;
  onScroll: (scrollTop: number) => void;
}

/** The servers that Discord recommends, of all kinds or of a category. */
export const ServerTabPanel = ({
  tab: { id, title, description, listTitle, categoryId },
  onScroll,
}: ServerTabPanelProps) => {
  const list = useTabServers(categoryId);

  useEffect(() => void loadTabServers(categoryId), [categoryId]);

  const isLoading = !list || list.isLoading;

  return (
    <DiscoveryPanel
      id={`servers-${id}`}
      banner={<DiscoveryBanner title={getText(title)} description={getText(description)} />}
      onScroll={onScroll}
    >
      <Heading className={styles.title} variant="heading-lg/semibold" color="text-strong">
        {listTitle && getText(listTitle)}
      </Heading>

      <div className={styles.grid}>
        {isLoading
          ? Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => <ServerCardPlaceholder key={index} />)
          : list.guilds.map((guild) => <ServerCard key={guild.id} guild={guild} />)}
      </div>
    </DiscoveryPanel>
  );
};
