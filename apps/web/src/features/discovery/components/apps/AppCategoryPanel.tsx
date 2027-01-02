import type { AppCategory } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { useState } from 'react';
import { DiscoveryBanner } from '@/features/discovery/components/DiscoveryBanner';
import { DiscoveryPanel } from '@/features/discovery/components/DiscoveryPanel';
import { useAppPage } from '@/features/discovery/hooks/useAppPage';
import styles from './AppCategoryPanel.module.css';
import { FoundApps } from './FoundApps';

const DESCRIPTIONS: Partial<Record<number, PlainMessage>> = {
  4: t.GLOBAL_DISCOVERY_APPS_ENTERTAINMENT_DESCRIPTION,
  6: t.GLOBAL_DISCOVERY_APPS_GAMES_DESCRIPTION,
  8: t.GLOBAL_DISCOVERY_APPS_MODERATION_AND_TOOLS_DESCRIPTION,
  9: t.GLOBAL_DISCOVERY_APPS_SOCIAL_DESCRIPTION,
  10: t.GLOBAL_DISCOVERY_APPS_UTILITIES_DESCRIPTION,
};

interface AppCategoryPanelProps {
  category: AppCategory;
  onScroll: (scrollTop: number) => void;
}

/** All apps of a category, the ones with the most use first. */
export const AppCategoryPanel = ({ category: { id, name }, onScroll }: AppCategoryPanelProps) => {
  const [page, setPage] = useState(1);
  const description = DESCRIPTIONS[id];

  return (
    <DiscoveryPanel
      id={`apps-${id}-${page}`}
      banner={<DiscoveryBanner title={name} description={description ? intl.string(description) : ''} />}
      onScroll={onScroll}
    >
      <div className={styles.apps}>
        <FoundApps found={useAppPage({ query: '', categoryId: id, page })} page={page} onPageChange={setPage} />
      </div>
    </DiscoveryPanel>
  );
};
