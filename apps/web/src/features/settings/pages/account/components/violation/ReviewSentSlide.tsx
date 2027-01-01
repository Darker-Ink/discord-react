import { intl, t } from '@discord/i18n';
import { Button, Heading, Stack } from 'discord-mana';
import picture from '@/features/settings/pages/account/assets/review-sent.png';
import { RULES_ARTICLE_URL } from '@/features/settings/pages/account/lib/reviews';
import { GUIDELINES_URL } from '@/features/settings/pages/account/lib/standingStates';
import { LinkRow } from './LinkRow';
import { ReviewSlide } from './ReviewSlide';
import styles from './ReviewSentSlide.module.css';

interface ReviewSentSlideProps {
  onDone: () => void;
}

export const ReviewSentSlide = ({ onDone }: ReviewSentSlideProps) => (
  <ReviewSlide
    picture={
      <div className={styles.picture}>
        <img src={picture} alt="" />
      </div>
    }
    title={intl.string(t.APPEAL_INGESTION_MODAL_REQUEST_SENT_HEADER)}
    subtitle={intl.string(t.APPEAL_INGESTION_MODAL_REQUEST_SENT_SUBHEADER)}
    contentClassName={styles.content}
    footer={<Button variant="primary" text={intl.string(t.DONE)} onClick={onDone} />}
  >
    <Heading className={styles.more} variant="heading-sm/semibold" color="text-strong">
      {intl.string(t.APPEAL_INGESTION_MODAL_REQUEST_SENT_ACTIONS_HEADER)}
    </Heading>

    <Stack direction="vertical" gap={8}>
      <LinkRow text={intl.string(t.APPEAL_INGESTION_MODAL_REQUEST_SENT_GUIDELINES_LINK)} url={GUIDELINES_URL} />
      <LinkRow text={intl.string(t.APPEAL_INGESTION_MODAL_REQUEST_SENT_RULES_LINK)} url={RULES_ARTICLE_URL} />
    </Stack>
  </ReviewSlide>
);
