import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Spinner, SpinnerTypes, Text } from 'discord-mana';
import { InfoCard } from '@/features/mod-view/components/InfoRow';
import { PageBody } from '@/features/mod-view/components/PageBody';
import { SubpageHeader } from '@/features/mod-view/components/ModPageHeader';
import { useMemberLog } from '@/features/mod-view/hooks/useMemberLog';
import { LogEntry } from './LogEntry';
import styles from './LogPage.module.css';

interface LogPageProps {
  guild: Guild;
  userId: string;
  onBack: () => void;
}

/** What moderators did about someone. */
export const LogPage = ({ guild, userId, onBack }: LogPageProps) => {
  const { entries, data, isLoading, hasError } = useMemberLog(guild, userId);

  return (
    <>
      <SubpageHeader onBack={onBack} />

      <PageBody>
        <div className={styles.log}>
          <Text variant="body-sm/medium" color="text-default" className={styles.title}>
            {intl.string(t.GUILD_MEMBER_MOD_VIEW_RECENT_AUDIT_LOG)}
          </Text>

          <InfoCard>
            {isLoading && entries.length === 0 && (
              <div className={styles.message}>
                <Spinner type={SpinnerTypes.SPINNING_CIRCLE} />
              </div>
            )}

            {hasError && (
              <div className={styles.message}>
                <Text variant="body-sm/semibold" color="text-default">
                  {intl.string(t.GUILD_SETTINGS_LABEL_AUDIT_LOG_ERROR_TITLE)}
                </Text>

                <Text variant="body-sm/normal" color="text-muted">
                  {intl.string(t.GUILD_SETTINGS_LABEL_AUDIT_LOG_ERROR_BODY)}
                </Text>
              </div>
            )}

            {entries.map((entry) => (
              <LogEntry key={entry.id} entry={entry} data={data} />
            ))}
          </InfoCard>
        </div>
      </PageBody>
    </>
  );
};
