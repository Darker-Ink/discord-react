const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const pad = (value: number) => String(value).padStart(2, '0');

const split = (seconds: number) => ({
  hours: Math.floor(seconds / HOUR),
  minutes: Math.floor((seconds % HOUR) / MINUTE),
  seconds: seconds % MINUTE,
});

/** 65 → `1:05`, 3665 → `1:01:05`. */
export const formatClock = (total: number) => {
  const { hours, minutes, seconds } = split(total);

  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`;
};

/** 65 → `1 minute 5 seconds`. */
export const formatDuration = (total: number) => {
  return Object.entries(split(total))
    .filter(([, value]) => value > 0)
    .map(([unit, value]) => `${value} ${value === 1 ? unit.slice(0, -1) : unit}`)
    .join(' ');
};

/** 65 → `1m 5s`. */
export const formatCountdown = (total: number) => {
  const { hours, minutes, seconds } = split(total % DAY);
  const parts = Object.entries({ d: Math.floor(total / DAY), h: hours, m: minutes, s: seconds });
  const first = parts.findIndex(([, value]) => value > 0);

  return parts
    .slice(first)
    .map(([unit, value]) => `${value}${unit}`)
    .join(' ');
};
