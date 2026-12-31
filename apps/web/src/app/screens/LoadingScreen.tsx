import { AccessibilityPreferencesContext, Anchor, isThemeLight, Text, useThemeContext } from 'discord-mana';
import clsx from 'clsx';
import { useContext, useEffect, useState } from 'react';
import darkLogoUrl from '@/app/assets/loading-dark.webm?url';
import lightLogoUrl from '@/app/assets/loading-light.webm?url';
import { getLoadingTip } from './loadingTips';
import styles from './LoadingScreen.module.css';

const STATUS_URL = 'https://discordstatus.com';

/** Long enough that something's probably wrong. */
const PATIENCE = 10_000;

const useIsSlow = () => {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), PATIENCE);

    return () => clearTimeout(timer);
  }, []);

  return isSlow;
};

/** Until the server list and channels are there. */
export const LoadingScreen = () => {
  const { theme } = useThemeContext();
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);
  const [tip] = useState(getLoadingTip);
  const isSlow = useIsSlow();

  return (
    <main className={styles.screen}>
      <video
        className={styles.logo}
        src={isThemeLight(theme) ? lightLogoUrl : darkLogoUrl}
        autoPlay={!reducedMotion.enabled}
        loop
        muted
        playsInline
        aria-label="Loading"
      />

      <div className={styles.tip}>
        <Text className={styles.title} variant="body-md/medium" color="text-subtle">
          Did you know
        </Text>

        <Text variant="body-md/normal" color="text-default">
          {tip}
        </Text>
      </div>

      <footer className={clsx(styles.problems, isSlow && styles.shown)} inert={!isSlow}>
        <Text variant="body-sm/normal" color="text-default">
          Connection problems?
        </Text>

        <Anchor className={styles.status} href={STATUS_URL}>
          Server Status
        </Anchor>
      </footer>
    </main>
  );
};
