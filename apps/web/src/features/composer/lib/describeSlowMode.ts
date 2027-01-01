import { intl, t } from '@discord/i18n';
import { splitDuration } from '@/shared/lib/formatDuration';

/** How often people can write, for an interval in seconds. */
export const describeSlowMode = (interval: number) => {
  const { hours, minutes, seconds } = splitDuration(interval);

  if (hours > 0) {
    return intl.formatToPlainString(t.CHANNEL_SLOWMODE_DESC_HOURS, { hours, minutes, seconds });
  }

  if (minutes > 0) {
    return intl.formatToPlainString(t.CHANNEL_SLOWMODE_DESC_MINUTES, { minutes, seconds });
  }

  return intl.formatToPlainString(t.CHANNEL_SLOWMODE_DESC, { seconds });
};
