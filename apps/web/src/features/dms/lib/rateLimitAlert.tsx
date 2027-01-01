import { intl, t } from '@discord/i18n';
import { APIError } from '@discord/core';
import { defineAlert } from '@/features/modals';
import { Countdown } from '@/shared/components/Countdown';

const rateLimited = defineAlert(({ end }: { end: number }) => ({
  title: intl.string(t.RATE_LIMITED),
  subtitle: intl.format(t.RATE_LIMITED_TRY_AGAIN_IN, { duration: <Countdown key="duration" end={end} /> }),
}));

/** Renaming a group or changing its icon too often. Other errors aren't shown. */
export const showRateLimit = (error: unknown) => {
  const seconds = error instanceof APIError ? Number(error.body.retry_after) : NaN;

  if (Number.isFinite(seconds)) {
    void rateLimited.open({ end: Date.now() + seconds * 1000 });
  }
};
