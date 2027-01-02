import clsx from 'clsx';
import type { ReactNode } from 'react';
import { useRoute } from 'wouter';
import { AccountPanel } from '@/features/account-panel';
import { ChannelList } from '@/features/channel-list';
import { DiscoverySidebar } from '@/features/discovery';
import { FavoritesSidebar } from '@/features/favorites';
import { PrivateChannelList } from '@/features/direct-messages';
import { GuildList } from '@/features/guild-list';
import { ViewedRolesBar } from '@/features/server-settings';
import { ListenAlongBar, SpotifyPausedNotice } from '@/features/spotify';
import { ONBOARDING_PAGE } from '@/features/onboarding';
import { RaidBar } from '@/features/members';
import { PendingMemberBar, PreviewBar, useLeavingPreviews } from '@/features/previews';
import { RejoinNotice, VoicePanel } from '@/features/voice';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { DISCOVERY_ROUTE, PENDING_SERVER_ROUTE } from '@/shared/lib/routes';
import { CustomizePanels } from './CustomizePanels';
import { LayoutGrid } from './LayoutGrid';
import styles from './MainLayout.module.css';
import { SidebarResizer } from './SidebarResizer';
import { TitleBar } from './TitleBar';
import { usePanelsHeight } from './usePanelsHeight';

export const MainLayout = ({ children }: { children: ReactNode }) => {
  const { guildId, channelId, isFavorites } = useCurrentRoute();
  const [isDiscovering] = useRoute(DISCOVERY_ROUTE);

  // The questions for new members and the servers that don't let the user in yet only leave the server list.
  const isOnboarding = channelId === ONBOARDING_PAGE;
  const [isPending] = useRoute(PENDING_SERVER_ROUTE);

  const panelsRef = usePanelsHeight();

  useLeavingPreviews(guildId);

  return (
    <LayoutGrid>
      <TitleBar />

      <div className={styles.guilds}>
        <GuildList />
      </div>

      <div className={styles.notices}>
        <PreviewBar guildId={guildId} />
        {!isOnboarding && <PendingMemberBar guildId={guildId} />}
        <RaidBar guildId={guildId} />
        <RejoinNotice />
        <SpotifyPausedNotice />
        <ViewedRolesBar guildId={guildId} />
      </div>

      {!isOnboarding && !isPending && (
        <div className={clsx(styles.channels, (guildId || isFavorites) && styles.ofServer)}>
          {isDiscovering && <DiscoverySidebar />}
          {isFavorites && <FavoritesSidebar />}
          {!isDiscovering && !isFavorites && (guildId ? <ChannelList guildId={guildId} /> : <PrivateChannelList />)}
          <SidebarResizer />
        </div>
      )}

      <div ref={panelsRef} className={styles.panels} hidden={isOnboarding || isPending}>
        <ListenAlongBar />
        <VoicePanel />
        <AccountPanel />
      </div>

      <div className={styles.page}>{children}</div>
      <CustomizePanels className={styles.customize} />
    </LayoutGrid>
  );
};
