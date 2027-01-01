import type { DiscoveryRequirements } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text, TextButton } from 'discord-mana';
import { serverSettingsModals } from '@/features/server-settings/modals';
import styles from './ActivityProblems.module.css';

const isKnown = (value: unknown) => value !== null && value !== undefined;

/** Why the server isn't active enough. */
export const ActivityProblems = ({ requirements }: { requirements: DiscoveryRequirements }) => {
  const problems = [
    !requirements.engagement_healthy && t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_ENGAGEMENT_FAILING,
    !requirements.retention_healthy && t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_RETENTION_FAILING,
  ].filter((problem) => problem !== false);

  const { health_score: score, engagement_healthy: isEngaged, retention_healthy: isRetained } = requirements;

  const hasDetails =
    (!isRetained && isKnown(score?.perc_ret_w1_intentful)) ||
    (!isEngaged && isKnown(score?.avg_nonnew_participators) && isKnown(score?.avg_nonnew_communicators));

  const openDetails = () => {
    if (score) {
      serverSettingsModals.serverActivity.open({
        score,
        isEngagementHealthy: isEngaged === true,
        isRetentionHealthy: isRetained === true,
      });
    }
  };

  return (
    <>
      <Text className={styles.intro} variant="body-sm/normal" color="text-muted">
        {intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_HEALTHY_DESCRIPTION_FAILING)}
      </Text>

      {problems.map((problem, index) => (
        <Text key={index} variant="body-sm/normal" color="text-feedback-critical">
          {intl.string(problem)}
        </Text>
      ))}

      {hasDetails && (
        <TextButton
          textVariant="body-sm/normal"
          text={intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_HEALTH_VIEW_DETAILS)}
          onClick={openDetails}
        />
      )}
    </>
  );
};
