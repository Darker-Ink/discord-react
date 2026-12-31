const pad = (value: number) => String(value).padStart(2, '0');

/** Hours, minutes and seconds until a date, like 23:59:04. A day more is 24 hours more. */
export const formatTimeLeft = (date: Date, now: number) => {
  const seconds = Math.max(0, Math.floor((date.getTime() - now) / 1000));

  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(pad).join(':');
};
