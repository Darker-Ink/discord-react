import { DiscordURL } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { branding } from '@discord/settings';
import {
  AccessibilityPreferencesContext,
  Anchor,
  isThemeLight,
  Text,
  useThemeContext,
  XNeutralIcon,
} from 'discord-mana';
import clsx from 'clsx';
import { useContext, useEffect, useState } from 'react';
import darkLogoUrl from '@/app/assets/loading-dark.webm?url';
import lightLogoUrl from '@/app/assets/loading-light.webm?url';
import octopusUrl from '@/shared/assets/brand/octopus.svg?url';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { pickLoadingTip } from './loadingTips';
import styles from './LoadingScreen.module.css';
import { StatusPageIcon } from './StatusPageIcon';
import { SwitchAccountLink } from './SwitchAccountLink';
import { useLinger } from './useLinger';

const SUPPORT_URL = 'https://twitter.com/discord_support';

const FADE_DURATION = 200;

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

const Logo = ({ isLeaving }: { isLeaving: boolean }) => {
  const { theme } = useThemeContext();
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);
  const isDiscord = branding.use('isDiscord');

  if (!isDiscord) {
    return (
      <div className={styles.logo}>
        <img
          className={clsx(styles.octopus, !reducedMotion.enabled && styles.swimming)}
          src={octopusUrl}
          alt={intl.string(t.LOADING)}
        />
      </div>
    );
  }

  return (
    <video
      className={styles.logo}
      src={isThemeLight(theme) ? lightLogoUrl : darkLogoUrl}
      autoPlay={!reducedMotion.enabled}
      loop={!isLeaving}
      muted
      playsInline
      aria-label={intl.string(t.LOADING)}
    />
  );
};

const Content = ({ isLeaving }: { isLeaving: boolean }) => {
  const [tip] = useState(pickLoadingTip);
  const isSlow = useIsSlow();

  return (
    <main className={styles.screen} data-is-leaving={isLeaving || undefined}>
      <Logo isLeaving={isLeaving} />

      <div className={styles.tip}>
        <Text className={styles.title} variant="body-md/medium" color="text-subtle">
          {intl.string(t.LOADING_DID_YOU_KNOW)}
        </Text>

        <Text variant="body-md/normal" color="text-default">
          {tip()}
        </Text>
      </div>

      <footer className={clsx(styles.problems, isSlow && styles.shown)} inert={!isSlow}>
        <Text className={styles.question} variant="body-sm/normal" color="text-default">
          {intl.string(t.CONNECTING_PROBLEMS_CTA)}
        </Text>

        <div className={styles.links}>
          <SwitchAccountLink />

          <Anchor className={styles.link} href={SUPPORT_URL}>
            <XNeutralIcon size="xs" color="currentColor" />
            {intl.string(t.TWEET_US)}
          </Anchor>

          <Anchor className={styles.link} href={DiscordURL.Status}>
            <StatusPageIcon />
            {intl.string(t.SERVER_STATUS)}
          </Anchor>
        </div>
      </footer>
    </main>
  );
};

/** On top of everything while there's no connection, at the start and whenever it's lost. */
export const LoadingScreen = () => {
  const isConnected = useClientStore('session', ({ connection }) => connection === 'connected');
  const isShown = useLinger(!isConnected, FADE_DURATION);

  return isShown && <Content isLeaving={isConnected} />;
};
