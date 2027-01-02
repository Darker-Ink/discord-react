import { getText, intl, t } from '@discord/i18n';
import { Heading, ServerIcon } from 'discord-mana';
import { useRef } from 'react';
import { DiscoveryHeader } from '@/features/discovery/components/header/DiscoveryHeader';
import { DiscoverySearchBox } from '@/features/discovery/components/header/DiscoverySearchBox';
import { DiscoveryTabs } from '@/features/discovery/components/header/DiscoveryTabs';
import { HubsTab } from '@/features/discovery/components/hubs/HubsTab';
import { useHeaderFit } from '@/features/discovery/hooks/useHeaderFit';
import { openServerTab, serverDiscovery, useServerDiscovery } from '@/features/discovery/lib/serverDiscovery';
import { closeServerSearch, searchServers } from '@/features/discovery/lib/serverLists';
import { SERVER_TABS } from '@/features/discovery/lib/serverTabs';
import { ServerResults } from './ServerResults';
import { ServerTabPanel } from './ServerTabPanel';
import styles from './ServersPage.module.css';

/** After this many pixels the header isn't see-through anymore. */
const FILL_DISTANCE = 100;

/** The public servers: what Discord recommends, by category, and searching all of them. */
export const ServersPage = () => {
  const headerRef = useRef<HTMLDivElement>(null);
  const { tabId, text, query } = useServerDiscovery((state) => state);
  const fit = useHeaderFit(text);
  const tabs = SERVER_TABS.map(({ id, label }) => ({ id, label: getText(label) }));
  const tab = SERVER_TABS.find(({ id }) => id === tabId)!;
  const isSearching = query !== null;

  const fillHeader = (scrollTop: number) => {
    headerRef.current?.style.setProperty('--discovery-header-fill', `${Math.min(scrollTop / FILL_DISTANCE, 1)}`);
  };

  return (
    <div className={styles.page}>
      <DiscoveryHeader
        ref={headerRef}
        icon={ServerIcon}
        isOverlay={!isSearching}
        onBack={isSearching ? closeServerSearch : undefined}
      >
        {isSearching ? (
          <Heading variant="heading-lg/semibold" color="text-strong" className={styles.title}>
            {intl.format(t.GLOBAL_DISCOVERY_SERVERS_SEARCH_RESULTS_HEADER, { query })}
          </Heading>
        ) : (
          <DiscoveryTabs
            tabs={tabs}
            selectedId={tabId}
            onSelect={openServerTab}
            onRoomChange={tabId === 'hubs' ? undefined : fit.onRoomChange}
            isCovered={fit.state === 'floating'}
          />
        )}

        {(isSearching || tabId !== 'hubs') && (
          <DiscoverySearchBox
            text={text}
            onChange={(value) => serverDiscovery.setState({ text: value })}
            onSearch={() => void searchServers()}
            onClear={closeServerSearch}
            state={isSearching ? 'inline' : fit.state}
            onOpen={fit.open}
            onBlur={fit.onBlur}
          />
        )}
      </DiscoveryHeader>

      {isSearching && <ServerResults query={query} />}
      {!isSearching && tabId === 'hubs' && <HubsTab tab={tab} onScroll={fillHeader} />}
      {!isSearching && tabId !== 'hubs' && <ServerTabPanel key={tabId} tab={tab} onScroll={fillHeader} />}
    </div>
  );
};
