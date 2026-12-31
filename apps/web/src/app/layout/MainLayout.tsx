import type { ReactNode } from 'react';
import { AccountPanel } from '@/features/account-panel';
import { ChannelList } from '@/features/channel-list';
import { PrivateChannelList } from '@/features/direct-messages';
import { GuildList } from '@/features/guild-list';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import styles from './MainLayout.module.css';
import { TitleBar } from './TitleBar';

export const MainLayout = ({ children }: { children: ReactNode }) => {
  const { guildId } = useCurrentRoute();

  return (
    <div className={styles.layout}>
      <TitleBar />

      <div className={styles.guilds}>
        <GuildList />
      </div>

      <div className={styles.channels}>{guildId ? <ChannelList guildId={guildId} /> : <PrivateChannelList />}</div>

      <div className={styles.panels}>
        <AccountPanel />
      </div>

      <div className={styles.page}>{children}</div>
    </div>
  );
};
