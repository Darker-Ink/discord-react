import clsx from 'clsx';
import type { ReactNode } from 'react';
import { useQuickSwitcherShortcut } from '@/features/account';
import { AccountPanel } from '@/features/account-panel';
import { ChannelList } from '@/features/channel-list';
import { PrivateChannelList } from '@/features/direct-messages';
import { GuildList } from '@/features/guild-list';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { LayoutGrid } from './LayoutGrid';
import styles from './MainLayout.module.css';
import { SidebarResizer } from './SidebarResizer';
import { TitleBar } from './TitleBar';

export const MainLayout = ({ children }: { children: ReactNode }) => {
  const { guildId } = useCurrentRoute();

  useQuickSwitcherShortcut();

  return (
    <LayoutGrid>
      <TitleBar />

      <div className={styles.guilds}>
        <GuildList />
      </div>

      <div className={clsx(styles.channels, guildId && styles.ofServer)}>
        {guildId ? <ChannelList guildId={guildId} /> : <PrivateChannelList />}
        <SidebarResizer />
      </div>

      <div className={styles.panels}>
        <AccountPanel />
      </div>

      <div className={styles.page}>{children}</div>
    </LayoutGrid>
  );
};
