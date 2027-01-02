import { intl, t } from '@discord/i18n';
import { Spinner, Text } from 'discord-mana';
import type { Authorize } from '@/features/apps/hooks/useAuthorize';
import { AppFacts } from './AppFacts';
import { AppHeading } from './AppHeading';
import { GameFeatures } from './GameFeatures';
import { ScopeList } from './ScopeList';
import styles from './AccessSummary.module.css';

interface AccessSummaryProps {
  authorize: Authorize;
}

/** What a well-known app gets, for windows that have more steps than this one. */
export const AccessSummary = ({ authorize }: AccessSummaryProps) => {
  const { info, error, scopes, scopeErrors, integrationType, disclosures } = authorize;

  if (error) {
    return (
      <>
        <div className={styles.heading}>
          <Text variant="body-lg/semibold" color="text-strong">
            {intl.string(t.ERROR)}
          </Text>
        </div>

        <Text variant="body-md/normal" color="text-default">
          {error}
        </Text>
      </>
    );
  }

  if (!info) {
    return (
      <div className={styles.loading}>
        <Spinner className={styles.spinner} />
      </div>
    );
  }

  const { application } = info;

  return (
    <>
      <div className={styles.heading}>
        <AppHeading info={info} scopes={scopes} />
      </div>

      <GameFeatures application={application} scopes={scopes} />

      <ScopeList
        application={application}
        scopes={scopes}
        integrationType={integrationType}
        errors={scopeErrors}
        isTrusted
      />

      <AppFacts info={info} scopes={scopes} disclosures={disclosures} isEmbedded />
    </>
  );
};
