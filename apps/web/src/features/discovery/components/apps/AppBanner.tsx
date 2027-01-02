import type { DirectoryApplication } from '@discord/core';
import clsx from 'clsx';
import { useState } from 'react';
import { useBannerGradient } from '@/features/discovery/hooks/useBannerGradient';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { getAppBannerURL } from '@/shared/lib/cdn';
import styles from './AppBanner.module.css';

const BANNER_SIZE = 600;

interface AppBannerProps {
  app: DirectoryApplication;
  icon: string;

  /** Moves, if the app has such a banner. */
  isAnimated?: boolean;

  className?: string;
}

/** The banner of the app's bot, or the colors of its icon. */
export const AppBanner = ({ app, icon, isAnimated = false, className }: AppBannerProps) => {
  const [isLoaded, setLoaded] = useState(false);
  const isStill = useReducedMotion();
  const background = useBannerGradient(icon);
  const url = app.bot && getAppBannerURL(app.bot, BANNER_SIZE, isAnimated && !isStill);

  return (
    <div className={clsx(styles.banner, className)}>
      {url ? (
        <img
          className={clsx(styles.picture, isLoaded && styles.loaded)}
          src={url}
          alt=""
          onLoad={() => setLoaded(true)}
        />
      ) : (
        background && <div className={clsx(styles.picture, styles.loaded)} style={{ background }} />
      )}
    </div>
  );
};
