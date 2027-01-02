import { DAY, HOUR, MINUTE } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useNow } from '@/shared/hooks/useNow';

interface PlayingTimeProps {
  name: string;
  startedAt: number;
}

/** "Factorio – 3h" */
export const PlayingTime = ({ name, startedAt }: PlayingTimeProps) => {
  const elapsed = Math.max(0, useNow() - startedAt);

  if (elapsed < MINUTE) {
    return intl.format(t.ACTIVITY_FEED_USER_PLAYING_JUST_STARTED, { name });
  }

  if (elapsed < HOUR) {
    return intl.format(t.ACTIVITY_FEED_USER_PLAYING_FOR_MINUTES, { name, time: Math.floor(elapsed / MINUTE) });
  }

  return elapsed < DAY
    ? intl.format(t.ACTIVITY_FEED_USER_PLAYING_FOR_HOURS, { name, time: Math.floor(elapsed / HOUR) })
    : intl.format(t.ACTIVITY_FEED_USER_PLAYING_FOR_DAYS, { name, time: Math.floor(elapsed / DAY) });
};
