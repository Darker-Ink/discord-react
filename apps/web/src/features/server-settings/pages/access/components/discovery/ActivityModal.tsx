import type { ActivityScore } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CloseButton, Heading, ModalContent, ModalRoot, Text, type ModalRenderProps } from 'discord-mana';
import { useId } from 'react';
import { ActivityGoal } from './ActivityGoal';
import styles from './ActivityModal.module.css';

/** What a server needs every week. */
const VISITORS = 40;

const COMMUNICATORS = 20;

/** In percent of the new members. */
const RETENTION = 10;

/** Some of them are texts. */
const toNumber = (score: number | string | null | undefined) => {
  return score === null || score === undefined ? null : Number(score);
};

interface ActivityModalProps extends ModalRenderProps {
  score: ActivityScore;
  isEngagementHealthy: boolean;
  isRetentionHealthy: boolean;
}

/** How active the server is, compared to what Server Discovery asks for. */
export const ActivityModal = ({
  score,
  isEngagementHealthy,
  isRetentionHealthy,
  transitionState,
  onClose,
}: ActivityModalProps) => {
  const titleId = useId();
  const scoreId = useId();

  const visitors = toNumber(score.avg_nonnew_participators);
  const communicators = toNumber(score.avg_nonnew_communicators);
  const retention = toNumber(score.perc_ret_w1_intentful);

  return (
    <ModalRoot transitionState={transitionState} size="medium" aria-labelledby={titleId}>
      <ModalContent className={styles.content}>
        <Heading id={titleId} className={styles.title} variant="heading-xl/semibold">
          {intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_HEALTHY_FAILING)}
        </Heading>

        <Text className={styles.intro} variant="body-sm/normal">
          {intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_HEALTH_DEFINITIONS_INTRO)}
        </Text>

        <div className={styles.divider} />

        {!isEngagementHealthy && visitors !== null && visitors < VISITORS && (
          <ActivityGoal
            title={t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_VISITOR_FAILING_ACTION}
            description={intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_VISITOR_FAILING_ACTION_DETAILS)}
            label={t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_VISITOR_PROGRESS_LABEL}
            value={visitors}
            needed={VISITORS}
            scoreId={scoreId}
          />
        )}

        {!isEngagementHealthy && communicators !== null && communicators < COMMUNICATORS && (
          <ActivityGoal
            title={t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_COMMUNICATOR_FAILING_ACTION}
            description={intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_COMMUNICATOR_FAILING_ACTION_DETAILS)}
            label={t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_COMMUNICATOR_PROGRESS_LABEL}
            value={communicators}
            needed={COMMUNICATORS}
            scoreId={scoreId}
          />
        )}

        {!isRetentionHealthy && retention !== null && (
          <ActivityGoal
            title={t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_RETENTION_FAILING_ACTION}
            description={intl.format(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_RETENTION_FAILING_ACTION_DETAILS_UPDATED, {})}
            label={t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_RETENTION_PROGRESS_LABEL}
            value={Math.floor(retention * 100)}
            needed={RETENTION}
            isPercent
            scoreId={scoreId}
          />
        )}

        <div className={styles.divider} />

        <Text id={scoreId} className={styles.note} variant="body-sm/normal" color="text-default">
          <sup aria-hidden>1 </sup>
          {intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_SCORE_EXPLAIN)}
        </Text>
      </ModalContent>

      <div className={styles.close}>
        <CloseButton onClick={onClose} />
      </div>
    </ModalRoot>
  );
};
