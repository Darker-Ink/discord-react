import type { Classification } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Anchor, ChevronSmallRightIcon, ShieldIcon, Text, tokens } from 'discord-mana';
import { useStanding } from '@/features/settings/pages/account/hooks/useStanding';
import { GUIDELINES_URL, TERMS_URL } from '@/features/settings/pages/account/lib/standingStates';
import { REVIEW_URL } from '@/features/settings/pages/account/lib/reviews';
import { reviewRequest } from '@/features/settings/pages/account/lib/violationModals';
import { isTooOldForReview } from '@/features/settings/pages/account/lib/violations';
import styles from './ViolationOptions.module.css';

interface ViolationOptionsProps {
  violation: Classification;
}

const ReviewOption = ({ violation }: ViolationOptionsProps) => {
  const canAskHere = useStanding()?.is_appeal_eligible && !violation.appeal_status;

  if (violation.appeal_status) {
    return (
      <Text variant="body-md/normal" color="text-muted">
        {intl.string(t.SAFETY_HUB_CLASSIFICATION_DETAIL_APPEAL_STATUS)}
      </Text>
    );
  }

  if (isTooOldForReview(violation)) {
    return (
      <div className={styles.expired}>
        <Text variant="body-md/medium" color="text-default">
          {intl.string(t.SAFETY_HUB_CLASSIFICATION_DETAIL_APPEAL_WINDOW_EXPIRED_HEADER)}
        </Text>

        <Text variant="body-sm/normal" color="text-muted">
          {intl.string(t.SAFETY_HUB_CLASSIFICATION_DETAIL_APPEAL_WINDOW_EXPIRED_BODY)}
        </Text>
      </div>
    );
  }

  return (
    <Text variant="body-md/normal" color="text-muted">
      {intl.format(t.SAFETY_HUB_CLASSIFICATION_DETAIL_ACTION_APPEAL_V2, {
        letUsKnowHook: (text) => (
          <Anchor
            key="review"
            href={canAskHere ? undefined : REVIEW_URL}
            onClick={canAskHere ? () => void reviewRequest.open({ violationId: violation.id }) : undefined}
          >
            {text}
          </Anchor>
        ),
      })}
    </Text>
  );
};

/** What the user can do now. */
export const ViolationOptions = ({ violation }: ViolationOptionsProps) => (
  <div>
    <Text variant="body-sm/medium" color="text-muted">
      {intl.string(t.SAFETY_HUB_CLASSIFICATION_DETAIL_WHAT_YOU_CAN_DO_HEADER)}
    </Text>

    <Text className={styles.explanation} variant="body-sm/normal">
      {intl.format(t.SAFETY_HUB_CLASSIFICATION_DETAIL_WHAT_YOU_CAN_DO_DESCRIPTION, {
        tosLink: TERMS_URL,
        communityGuidelinesLink: GUIDELINES_URL,
      })}
    </Text>

    <Anchor className={styles.rule} href={violation.explainer_link} useDefaultUnderlineStyles={false}>
      <div className={styles.icon}>
        <ShieldIcon size="md" color={tokens.colors.BORDER_FOCUS} />
      </div>

      <div className={styles.name}>
        <Text variant="body-md/normal">
          {intl.format(t.SAFETY_HUB_CLASSIFICATION_DETAIL_POLICY_CARD_HEADER_V2, {
            classificationDescription: violation.description,
          })}
        </Text>
      </div>

      <div className={styles.arrow}>
        <ChevronSmallRightIcon size="md" color={tokens.colors.INTERACTIVE_TEXT_DEFAULT} />
      </div>
    </Anchor>

    <div className={styles.review}>
      <ReviewOption violation={violation} />
    </div>
  </div>
);
