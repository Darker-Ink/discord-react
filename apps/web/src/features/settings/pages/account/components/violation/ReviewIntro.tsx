import { ReviewPlace, type Classification } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Stack, Text } from 'discord-mana';
import { AGE_CHECK_URL, APP_REVIEW_URL } from '@/features/settings/pages/account/lib/reviews';
import { LinkRow } from './LinkRow';
import { ReviewSlide } from './ReviewSlide';
import { RuleName } from './RuleName';
import { ViolationEvidence } from './ViolationEvidence';
import styles from './ReviewIntro.module.css';

interface ReviewIntroProps {
  violation: Classification;
  isInEurope: boolean;
  onNext: () => void;
  onClose: () => void;
}

export const ReviewIntro = ({ violation, isInEurope, onNext, onClose }: ReviewIntroProps) => {
  const {
    is_coppa: isTooYoung = false,
    is_developer_classification: isAboutApp = false,
    appeal_ingestion_type: place,
  } = violation;

  const canAskHere = !isTooYoung && !isAboutApp && (place ?? ReviewPlace.App) === ReviewPlace.App;

  return (
    <ReviewSlide
      title={intl.string(t.APPEAL_INGESTION_MODAL_HEADER)}
      subtitle={intl.string(t.APPEAL_INGESTION_MODAL_SPEED_BUMP_SUBHEADER)}
      contentClassName={styles.content}
      onClose={onClose}
      footer={canAskHere && <Button variant="primary" text={intl.string(t.NEXT)} onClick={onNext} />}
    >
      <ViolationEvidence violation={violation} />

      <Text className={styles.label} variant="body-xs/semibold" color="text-default">
        {intl.string(t.APPEAL_INGESTION_MODAL_SPEED_BUMP_POLICY_HEADER)}
      </Text>

      <RuleName name={violation.description} />

      <Stack direction="vertical" gap={8}>
        {isTooYoung && (
          <LinkRow text={intl.string(t.APPEAL_INGESTION_AGE_VERIFICATION_LINK_TITLE)} url={AGE_CHECK_URL} />
        )}

        {isAboutApp && (
          <LinkRow
            text={intl.string(t.APPEAL_INGESTION_MODAL_SPEED_BUMP_SUBMIT_DEVELOPER_APPEAL)}
            url={APP_REVIEW_URL}
          />
        )}

        {!isTooYoung && (
          <LinkRow text={intl.string(t.APPEAL_INGESTION_LEARN_MORE_LINK_TITLE)} url={violation.explainer_link ?? ''} />
        )}
      </Stack>

      {canAskHere && isInEurope && (
        <Text className={styles.more} variant="body-xs/normal">
          {intl.format(t.APPEAL_INGESTION_MODAL_SPEED_BUMP_LEARN_MORE_OTHER_OPTIONS_DSA, {})}
        </Text>
      )}
    </ReviewSlide>
  );
};
