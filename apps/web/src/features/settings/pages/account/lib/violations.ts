import { DAY, getSnowflakeTime, type AccountStanding, type Classification } from '@discord/core';

const isActive = ({ max_expiration_time: expiresAt }: Classification) => {
  return Boolean(expiresAt) && Date.parse(expiresAt!) > Date.now();
};

/** The ones that still count and the ones that don't. The newest come first. */
export const splitViolations = ({ classifications, guild_classifications: ofGuilds = [] }: AccountStanding) => {
  const sorted = [...classifications, ...(ofGuilds ?? [])].toSorted(
    (a, b) => getSnowflakeTime(b.id) - getSnowflakeTime(a.id),
  );

  return { active: sorted.filter(isActive), expired: sorted.filter((violation) => !isActive(violation)) };
};

const MAX_REVIEW_AGE = 182 * DAY;

export const isTooOldForReview = ({ id }: Classification) => Date.now() - getSnowflakeTime(id) > MAX_REVIEW_AGE;
