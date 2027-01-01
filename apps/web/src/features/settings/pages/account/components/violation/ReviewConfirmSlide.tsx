import { APIError, ErrorCode, type Classification } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Anchor, Button, ButtonGroup, Heading, Text, TextArea } from 'discord-mana';
import { useState } from 'react';
import { UserError, useSubmit } from '@/features/modals';
import { getReviewReasons } from '@/features/settings/pages/account/lib/reviews';
import { client } from '@/shared/lib/client';
import { ReviewSlide } from './ReviewSlide';
import { RuleName } from './RuleName';
import styles from './ReviewConfirmSlide.module.css';

const describeError = (error: unknown) => {
  const isNotAllowed = error instanceof APIError && error.code === ErrorCode.ReviewNotAllowed;

  return intl.string(
    isNotAllowed
      ? t.APPEAL_INGESTION_MODAL_CONFIRM_SUBMISSION_DEFLECTION_ERROR
      : t.APPEAL_INGESTION_MODAL_CONFIRM_SUBMISSION_ERROR,
  );
};

interface ReviewConfirmSlideProps {
  violation: Classification;
  reason: number;
  note: string;

  /** Others can't add a note. */
  isInEurope: boolean;

  onNoteChange: (note: string) => void;
  onNext: () => void;
  onBack: () => void;
  onClose: () => void;
}

export const ReviewConfirmSlide = ({
  violation,
  reason,
  note,
  isInEurope,
  onNoteChange,
  onNext,
  onBack,
  onClose,
}: ReviewConfirmSlideProps) => {
  const [isEditing, setEditing] = useState(false);
  const reasonName = getReviewReasons().find(({ value }) => value === reason)?.name;

  const { submit, isPending, error } = useSubmit(async () => {
    try {
      await client.account.requestReview(violation.id, reason, note);
    } catch (caught) {
      throw new UserError(describeError(caught));
    }
  }, onNext);

  return (
    <ReviewSlide
      title={intl.string(t.APPEAL_INGESTION_MODAL_HEADER)}
      subtitle={intl.string(t.APPEAL_INGESTION_MODAL_CONFIRM_SUBMISSION_SUBHEADER)}
      onClose={onClose}
      isFooterStacked
      footer={
        <>
          {error && (
            <Text className={styles.error} variant="body-lg/normal" color="text-feedback-critical">
              {error}
            </Text>
          )}

          <div className={styles.buttons}>
            <ButtonGroup direction="horizontal-reverse">
              <Button variant="secondary" text={intl.string(t.BACK)} disabled={isPending} onClick={onBack} />

              <Button
                variant="critical-primary"
                text={intl.string(t.SUBMIT)}
                loading={isPending}
                onClick={() => void submit()}
              />
            </ButtonGroup>
          </div>
        </>
      }
    >
      <ul className={styles.list}>
        {[reasonName, note].filter(Boolean).map((text) => (
          <li key={text} className={styles.item}>
            <Text tag="span" variant="body-md/normal">
              {text}
            </Text>
          </li>
        ))}
      </ul>

      {isInEurope && (
        <div className={styles.edit}>
          <Anchor onClick={() => setEditing(!isEditing)}>
            <Heading variant="heading-sm/medium" color="text-link">
              {intl.string(
                note
                  ? t.APPEAL_INGESTION_MODAL_CONFIRM_SUBMISSION_EDIT_DETAILS
                  : t.APPEAL_INGESTION_MODAL_CONFIRM_SUBMISSION_ADD_DETAILS,
              )}
            </Heading>
          </Anchor>
        </div>
      )}

      {isInEurope && isEditing && (
        <div className={styles.note}>
          <TextArea value={note} onChange={onNoteChange} />
        </div>
      )}

      <RuleName name={violation.description} />

      <Text className={styles.footnote} variant="body-xs/medium" color="text-default">
        {intl.string(t.APPEAL_INGESTION_MODAL_CONFIRM_SUBMISSION_FOOTER)}
      </Text>
    </ReviewSlide>
  );
};
