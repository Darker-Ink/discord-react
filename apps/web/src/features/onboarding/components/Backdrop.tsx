import type { Guild } from '@discord/core';
import clsx from 'clsx';
import { PulseGradientRive } from 'discord-mana';
import type { ReactNode } from 'react';
import { GuildSplash } from '@/shared/components/GuildSplash';
import { getGuildSplashURL } from '@/shared/lib/cdn';
import styles from './Backdrop.module.css';

interface BackdropProps {
  guild: Guild;
  className?: string;
  children: ReactNode;
}

const SPLASH_SIZE = 2048;

/** The server's invite picture in its own color, or a moving gradient. */
export const Backdrop = ({ guild, className, children }: BackdropProps) => {
  const splash = getGuildSplashURL(guild, SPLASH_SIZE);

  return (
    <main className={clsx(styles.backdrop, !splash && styles.plain, className)} aria-label={guild.name}>
      {splash ? <GuildSplash src={splash} /> : <PulseGradientRive className={styles.fill} />}
      {children}
    </main>
  );
};
