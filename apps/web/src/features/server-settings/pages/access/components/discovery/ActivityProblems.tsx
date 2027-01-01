import type { DiscoveryRequirements } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import styles from './ActivityProblems.module.css';

/** Why the server isn't active enough. */
export const ActivityProblems = ({ requirements }: { requirements: DiscoveryRequirements }) => {
  const problems = [
    !requirements.engagement_healthy && t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_ENGAGEMENT_FAILING,
    !requirements.retention_healthy && t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_RETENTION_FAILING,
  ].filter((problem) => problem !== false);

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
    </>
  );
};
