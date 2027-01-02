import { AppsIcon, Heading, ScrollerThin } from 'discord-mana';
import clsx from 'clsx';
import { useEffect, useRef, useState } from 'react';
import { AppsLoading } from '@/features/discovery/components/apps/AppsLoading';
import { AppsProblem } from '@/features/discovery/components/apps/AppsProblem';
import pageStyles from '@/features/discovery/components/DiscoveryPage.module.css';
import { DiscoveryHeader } from '@/features/discovery/components/header/DiscoveryHeader';
import { useDirectory } from '@/features/discovery/hooks/useDirectory';
import { useScrollMemory } from '@/features/discovery/hooks/useScrollMemory';
import { goBackInApps, rememberAppPlace } from '@/features/discovery/lib/appPlaces';
import { useWidth } from '@/shared/hooks/useWidth';
import { client } from '@/shared/lib/client';
import { DISCOVERY_APPS_PATH } from '@/shared/lib/routes';
import { AppAbout } from './AppAbout';
import { AppButtons, type AppButtonsWidth } from './AppButtons';
import { AppFactList } from './AppFactList';
import { AppHead } from './AppHead';
import styles from './AppProfile.module.css';
import { SimilarApps } from './SimilarApps';

/** With less than this there's no room for the facts next to the text, and for even less words on the buttons. */
const SMALL = 700;
const TINY = 455;

const getButtonsWidth = (width: number): AppButtonsWidth => {
  if (width > SMALL || width === 0) {
    return 'wide';
  }

  return width > TINY ? 'small' : 'tiny';
};

/** Everything about an app, and adding it. */
export const AppProfile = ({ applicationId }: { applicationId: string }) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const [areButtonsVisible, setButtonsVisible] = useState(true);
  const { ref: widthRef, width } = useWidth();

  const { value, hasFailed } = useDirectory(`app:${applicationId}`, (locale) =>
    client.applications.directory.get(applicationId, locale),
  );

  const app = value?.id === applicationId ? value : undefined;
  const buttonsWidth = getButtonsWidth(width);
  const isWide = buttonsWidth === 'wide';

  useEffect(() => rememberAppPlace(`${DISCOVERY_APPS_PATH}/${applicationId}`), [applicationId]);

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: 0 });
  }, [applicationId]);

  useScrollMemory(`app-${applicationId}`, scrollerRef);

  // The header has them once they're scrolled away.
  useEffect(() => {
    if (!app || !buttonsRef.current) {
      return;
    }

    const observer = new IntersectionObserver(([entry]) => setButtonsVisible(entry.isIntersecting), {
      root: scrollerRef.current,
    });

    observer.observe(buttonsRef.current);

    return () => observer.disconnect();
  }, [app]);

  return (
    <div ref={widthRef} className={pageStyles.page}>
      <DiscoveryHeader icon={AppsIcon} onBack={goBackInApps}>
        <Heading className={styles.title} variant="heading-lg/semibold" color="text-strong" lineClamp={1}>
          {app?.name}
        </Heading>

        <div className={clsx(styles.headerButtons, areButtonsVisible && styles.hidden)}>
          {app && <AppButtons app={app} size="sm" width={buttonsWidth} />}
        </div>
      </DiscoveryHeader>

      <ScrollerThin ref={scrollerRef} className={styles.scroller}>
        {!app && (
          <div className={styles.empty}>
            {hasFailed ? <AppsProblem /> : <AppsLoading isLoading>{null}</AppsLoading>}
          </div>
        )}

        {app && (
          <div className={styles.app}>
            <AppHead app={app} buttonsRef={buttonsRef} buttonsWidth={buttonsWidth} />

            <div className={styles.columns}>
              <div className={styles.main}>
                <AppAbout app={app} hasFacts={!isWide} />
                <SimilarApps applicationId={app.id} />
              </div>

              {isWide && (
                <div className={styles.facts}>
                  <AppFactList app={app} />
                </div>
              )}
            </div>
          </div>
        )}
      </ScrollerThin>
    </div>
  );
};
