import { ReviewReason } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, ButtonGroup, RadioGroup, Text, TextArea } from 'discord-mana';
import { getReviewReasons } from '@/features/settings/pages/account/lib/reviews';
import { ReviewSlide } from './ReviewSlide';
import styles from './ReviewReasonSlide.module.css';

const MAX_NOTE_LENGTH = 1024;

interface ReviewReasonSlideProps {
  reason: number;
  note: string;

  /** Others can't add a note. */
  isInEurope: boolean;

  onReasonChange: (reason: number) => void;
  onNoteChange: (note: string) => void;
  onNext: () => void;
  onBack: () => void;
  onClose: () => void;
}

export const ReviewReasonSlide = ({
  reason,
  note,
  isInEurope,
  onReasonChange,
  onNoteChange,
  onNext,
  onBack,
  onClose,
}: ReviewReasonSlideProps) => (
  <ReviewSlide
    title={intl.string(t.APPEAL_INGESTION_MODAL_HEADER)}
    subtitle={intl.string(t.APPEAL_INGESTION_MODAL_COLLECT_SIGNAL_SUBHEADER)}
    contentClassName={styles.content}
    onClose={onClose}
    footer={
      <ButtonGroup direction="horizontal-reverse">
        <Button variant="primary" text={intl.string(t.NEXT)} onClick={onNext} />
        <Button variant="secondary" text={intl.string(t.BACK)} onClick={onBack} />
      </ButtonGroup>
    }
  >
    <RadioGroup
      value={reason}
      options={getReviewReasons()}
      onChange={(next) => {
        onReasonChange(next);

        if (next !== ReviewReason.Other) {
          onNoteChange('');
        }
      }}
    />

    {isInEurope && reason === ReviewReason.Other && (
      <>
        <TextArea
          rows={4}
          maxLength={MAX_NOTE_LENGTH}
          placeholder={intl.string(t.APPEAL_INGESTION_FREE_TEXT_REASON_ACTION_SHEET_PLACEHOLDER)}
          value={note}
          onChange={onNoteChange}
          autoFocus
        />

        <Text variant="body-sm/normal" color="text-muted">
          {intl.string(t.APPEAL_INGESTION_FREE_TEXT_REASON_ACTION_SHEET_FOOTER)}
        </Text>
      </>
    )}

    <Text className={styles.disclaimer} variant="body-sm/normal">
      {intl.format(t.APPEAL_INGESTION_MODAL_COLLECT_SIGNAL_DISCLAIMER, {})}
    </Text>
  </ReviewSlide>
);
