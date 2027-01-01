import { intl, t } from '@discord/i18n';
import { Heading, ScrollerNone, Text } from 'discord-mana';
import { useState, type CSSProperties, type UIEvent } from 'react';
import { AppDescription } from '@/features/apps';
import { useAppColors } from '@/features/app-launcher/hooks/useAppColors';
import { useFullApp } from '@/features/app-launcher/hooks/useFullApp';
import { isBuiltIn } from '@/features/app-launcher/lib/builtInApp';
import type { LauncherApp } from '@/features/app-launcher/lib/types';
import { isPartnerApp } from '@/shared/lib/applications';
import { AppActions } from './AppActions';
import { AppCommands } from './AppCommands';
import styles from './AppDetails.module.css';
import { AppIcon } from './AppIcon';
import { LauncherBackButton } from './LauncherBackButton';

/** In px. The banner is over the first part of the page, and the header stays at the top. */
const BANNER_HEIGHT = 106;
const HEADER_HEIGHT = 66;

/** The header is complete after this much. Less when the page is too short to scroll that far. */
const FULL_SCROLL = BANNER_HEIGHT + 20;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** From 0 while the whole banner shows to 1 with only the header. */
const getProgress = ({ scrollTop, scrollHeight, clientHeight }: HTMLElement) => {
  const start = BANNER_HEIGHT - HEADER_HEIGHT;
  const end = clamp(scrollHeight - clientHeight, start + 1, FULL_SCROLL);

  return clamp((scrollTop - start) / (end - start), 0, 1);
};

/** What an app is, and everything it can do here. */
export const AppDetails = ({ app: known }: { app: LauncherApp }) => {
  const { app, isLoaded } = useFullApp(known);
  const [progress, setProgress] = useState(0);
  const colors = useAppColors(app);

  return (
    <ScrollerNone
      className={styles.page}
      fade
      role="region"
      aria-label={intl.formatToPlainString(t.APP_LAUNCHER_SECTION_APPLICATION_DETAILS_ARIA_LABEL, {
        applicationName: app.name,
      })}
      style={{ ...colors, '--header-progress': progress } as CSSProperties}
      onScroll={({ currentTarget }: UIEvent<HTMLElement>) => setProgress(getProgress(currentTarget))}
    >
      <div className={styles.sticky}>
        <div className={styles.header} />
        <LauncherBackButton className={styles.back} />

        <Heading className={styles.headerName} variant="heading-lg/semibold">
          {app.name}
        </Heading>
      </div>

      {!isBuiltIn(app) && (
        <div className={styles.actions}>
          <AppActions app={app} canReport={isLoaded} />
        </div>
      )}

      <div className={styles.banner} />
      <AppIcon app={app} size={80} className={styles.icon} />

      <div className={styles.about}>
        <div className={styles.title}>
          <Heading variant="heading-xl/semibold" lineClamp={1}>
            {app.name}
          </Heading>

          {isPartnerApp(app) && (
            <Text className={styles.partner} variant="body-xs/medium" color="text-default">
              {intl.string(t.APP_DIRECTORY_PARTNER)}
            </Text>
          )}
        </div>

        {app.description && <AppDescription description={app.description} maxLines={2} />}
      </div>

      <AppCommands app={app} />
    </ScrollerNone>
  );
};
