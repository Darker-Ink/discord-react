import type { Guild } from '@discord/core';
import clsx from 'clsx';
import { PulseGradientRive } from 'discord-mana';
import type { CSSProperties, ReactNode } from 'react';
import { usePictureColor } from '@/features/onboarding/hooks/usePictureColor';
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
  const color = usePictureColor(splash);

  return (
    <main className={clsx(styles.backdrop, !splash && styles.plain, className)} aria-label={guild.name}>
      {splash ? (
        <>
          <img className={styles.fill} src={splash} alt="" />

          {color && (
            <div className={clsx(styles.fill, styles.tint)} style={{ '--custom-tint': color } as CSSProperties} />
          )}

          <div className={clsx(styles.fill, styles.shade)} />
        </>
      ) : (
        <PulseGradientRive className={styles.fill} />
      )}

      {children}
    </main>
  );
};
