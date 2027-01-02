import clsx from 'clsx';
import { useEffect } from 'react';
import { useLocation, useParams } from 'wouter';
import { usePendingServer } from '@/features/pending-servers/hooks/usePendingServer';
import { GuildSplash } from '@/shared/components/GuildSplash';
import { useGuild } from '@/shared/hooks/useEntities';
import { getGuildSplashURL } from '@/shared/lib/cdn';
import { getChannelPath } from '@/shared/lib/routes';
import { ApplicationCard } from './ApplicationCard';
import styles from './PendingServerScreen.module.css';

const SPLASH_SIZE = 2048;

/** Where the user's application for a server stands, in place of its channels. */
export const PendingServerScreen = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [, navigate] = useLocation();
  const { guild, request } = usePendingServer(guildId);
  const isJoined = useGuild(guildId) !== undefined;
  const splash = guild && getGuildSplashURL({ id: guild.id, splash: guild.splash ?? null }, SPLASH_SIZE);

  useEffect(() => {
    if (isJoined) {
      navigate(getChannelPath(guildId), { replace: true });
    }
  }, [isJoined, guildId, navigate]);

  return (
    <main className={clsx(styles.page, !splash && styles.plain)} aria-label={guild?.name}>
      {splash && <GuildSplash src={splash} />}
      <div className={styles.content}>{request && <ApplicationCard request={request} guild={guild} />}</div>
    </main>
  );
};
