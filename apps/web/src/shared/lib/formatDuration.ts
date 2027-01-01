import { SecondsIn } from '@discord/core';
import { intl, t } from '@discord/i18n';

const pad = (value: number) => String(value).padStart(2, '0');

export const splitDuration = (seconds: number) => ({
  hours: Math.floor(seconds / SecondsIn.Hour),
  minutes: Math.floor((seconds % SecondsIn.Hour) / SecondsIn.Minute),
  seconds: seconds % SecondsIn.Minute,
});

/** 65 → `1:05`, 3665 → `1:01:05`. */
export const formatClock = (total: number) => {
  const { hours, minutes, seconds } = splitDuration(total);

  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`;
};

/** 65 → `00`, `01` and `05` with their units. Days are only there when it takes that long. */
export const getCountdownParts = (total: number) => {
  const { hours, minutes, seconds } = splitDuration(total % SecondsIn.Day);
  const days = Math.floor(total / SecondsIn.Day);

  const parts = [
    { value: hours, unit: t.COUNTDOWN_UNITS_HOURS },
    { value: minutes, unit: t.COUNTDOWN_UNITS_MINUTES },
    { value: seconds, unit: t.COUNTDOWN_UNITS_SECONDS },
  ];

  if (days > 0) {
    parts.unshift({ value: days, unit: t.COUNTDOWN_UNITS_DAYS });
  }

  return parts.map(({ value, unit }) => ({ value: pad(value), unit: intl.string(unit) }));
};

/** Like `23:59:04`, or `06:23:59:04` with days in front. */
export const formatCountdown = (total: number) => {
  return getCountdownParts(total)
    .map(({ value }) => value)
    .join(':');
};
