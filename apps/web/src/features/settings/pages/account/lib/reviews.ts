import { ReviewReason } from '@discord/core';
import { intl, t } from '@discord/i18n';

/** For who can't ask in the app. */
export const REVIEW_URL = 'https://support.discord.com/hc/requests/new?ticket_form_id=360000029731';

export const AGE_CHECK_URL = REVIEW_URL;
export const APP_REVIEW_URL = 'https://dis.gd/app-appeal';
export const RULES_ARTICLE_URL = 'https://support.discord.com/hc/articles/18210965981847';

const REASONS = [
  { value: ReviewReason.NotAViolation, name: t.APPEAL_INGESTION_MODAL_COLLECT_SIGNAL_DIDNT_VIOLATE_POLICY },
  { value: ReviewReason.UnfairRule, name: t.APPEAL_INGESTION_MODAL_COLLECT_SIGNAL_TOO_STRICT_UNFAIR },
  { value: ReviewReason.UnfairPenalty, name: t.APPEAL_INGESTION_MODAL_COLLECT_SIGNAL_DONT_AGREE_PENALTY },
  { value: ReviewReason.Other, name: t.APPEAL_INGESTION_MODAL_COLLECT_SIGNAL_SOMETHING_ELSE },
];

export const getReviewReasons = () => REASONS.map(({ value, name }) => ({ value, name: intl.string(name) }));

/** A rule's name at the start of a line. */
export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
