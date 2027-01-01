import { DAY, isBoostOver, type AppliedBoost } from '@discord/core';
import { getSnowflakeTime } from '@discord/core';

/** From then on it's said that a boost ends. */
const NOTICE_TIME = 3 * DAY;

export interface BoostPhase {
  type: 'given' | 'ending' | 'over';

  /** When that began, in milliseconds. */
  since: number;
}

export const getBoostPhase = (boost: AppliedBoost, now: number): BoostPhase => {
  const start = getSnowflakeTime(boost.id);
  const end = boost.ends_at ? Date.parse(boost.ends_at) : null;

  if (isBoostOver(boost, now)) {
    return { type: 'over', since: end ?? start };
  }

  return end !== null && end - now <= NOTICE_TIME
    ? { type: 'ending', since: end - NOTICE_TIME }
    : { type: 'given', since: start };
};
