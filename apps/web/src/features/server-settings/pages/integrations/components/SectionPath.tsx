import { intl, t } from '@discord/i18n';
import { ChevronSmallRightIcon, Clickable, Heading } from 'discord-mana';
import { use } from 'react';
import { openSection } from '@/features/server-settings/pages/integrations/lib/integrationsView';
import { UnsavedChangesContext } from '@/shared/components/UnsavedChanges';
import styles from './SectionPath.module.css';

/** The title of the page, which leads back to the overview from the other sections. */
export const SectionPath = ({ title }: { title?: string }) => {
  const { tryToLeave } = use(UnsavedChangesContext);

  if (title === undefined) {
    return (
      <div className={styles.path}>
        <Heading variant="heading-lg/semibold">{intl.string(t.INTEGRATIONS_OVERVIEW)}</Heading>
      </div>
    );
  }

  return (
    <div className={styles.path}>
      <Clickable tag="span" className={styles.link} onClick={() => tryToLeave(() => openSection('overview'))}>
        <Heading variant="heading-lg/semibold" className={styles.overview}>
          {intl.string(t.INTEGRATIONS_OVERVIEW)}
        </Heading>
      </Clickable>

      <ChevronSmallRightIcon size="custom" width={24} height={24} color="currentColor" className={styles.arrow} />
      <Heading variant="heading-lg/semibold">{title}</Heading>
    </div>
  );
};
