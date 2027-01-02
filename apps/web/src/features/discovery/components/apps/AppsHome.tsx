import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Heading } from 'discord-mana';
import { HaveQuestions } from '@/features/app-launcher/components/HaveQuestions';
import { DiscoveryBanner } from '@/features/discovery/components/DiscoveryBanner';
import { DiscoveryPanel } from '@/features/discovery/components/DiscoveryPanel';
import { useDirectory } from '@/features/discovery/hooks/useDirectory';
import { client } from '@/shared/lib/client';
import { AppCard } from './AppCard';
import styles from './AppsHome.module.css';
import { AppsLoading } from './AppsLoading';
import { AppsProblem } from './AppsProblem';

/** Pictures that turn. They aren't shown here. */
const GALLERY = 2;

const Collections = () => {
  const { value, isLoading, hasFailed } = useDirectory('collections', client.applications.directory.getCollections);

  if (hasFailed) {
    return <AppsProblem />;
  }

  return (
    <AppsLoading isLoading={isLoading}>
      {value
        ?.filter(({ type }) => type !== GALLERY)
        .map(({ id, title, application_directory_collection_items: items }, index) => (
          <section key={id}>
            <Heading
              className={clsx(styles.title, index === 0 && styles.first)}
              variant="heading-lg/semibold"
              color="text-strong"
            >
              {title}
            </Heading>

            <div className={styles.apps}>
              {items.map(
                ({ id: itemId, application }) => application && <AppCard key={itemId} app={application} hasCategory />,
              )}
            </div>
          </section>
        ))}
    </AppsLoading>
  );
};

export const AppsHome = ({ onScroll }: { onScroll: (scrollTop: number) => void }) => (
  <DiscoveryPanel
    id="apps-home"
    banner={
      <DiscoveryBanner
        title={intl.format(t.GLOBAL_DISCOVERY_APPS_FEATURED_TITLE, {})}
        description={intl.string(t.GLOBAL_DISCOVERY_APPS_FEATURED_DESCRIPTION)}
      />
    }
    onScroll={onScroll}
  >
    <div className={styles.home}>
      <Collections />

      <div className={styles.questions}>
        <HaveQuestions />
      </div>
    </div>
  </DiscoveryPanel>
);
