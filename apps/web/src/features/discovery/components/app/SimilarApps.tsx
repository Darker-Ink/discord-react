import { intl, t } from '@discord/i18n';
import { Heading } from 'discord-mana';
import { useDirectory } from '@/features/discovery/hooks/useDirectory';
import { client } from '@/shared/lib/client';
import { SimilarApp } from './SimilarApp';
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
      <hr className={styles.line} />

      <Heading className={styles.title} variant="heading-xs/semibold" color="text-strong">
        {intl.string(t.APP_DIRECTORY_PROFILE_RELATED_APPS_HEADING)}
      </Heading>

      <div className={styles.grid}>
        {value.applications.slice(0, MAX_APPS).map((app) => (
          <SimilarApp key={app.id} app={app} />
        ))}
      </div>
    </section>
  );
};
