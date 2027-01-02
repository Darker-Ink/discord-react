import { intl, t } from '@discord/i18n';
import { Heading } from 'discord-mana';
import { AppCard } from '@/features/discovery/components/apps/AppCard';
import { useDirectory } from '@/features/discovery/hooks/useDirectory';
import { client } from '@/shared/lib/client';
import styles from './SimilarApps.module.css';

const MAX_APPS = 3;

export const SimilarApps = ({ applicationId }: { applicationId: string }) => {
  const { value } = useDirectory(`similar:${applicationId}`, (locale) =>
    client.applications.directory.getSimilar(applicationId, locale),
  );

  if (!value?.applications.length) {
    return null;
  }

  return (
    <section className={styles.section}>
      <Heading variant="heading-lg/semibold" color="text-strong">
        {intl.string(t.APP_DIRECTORY_PROFILE_RELATED_APPS_HEADING)}
      </Heading>

      <div className={styles.grid}>
        {value.applications.slice(0, MAX_APPS).map((app) => (
          <AppCard key={app.id} app={app} />
        ))}
      </div>
    </section>
  );
};
