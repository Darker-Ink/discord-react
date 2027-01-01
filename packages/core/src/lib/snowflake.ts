import { DAY, DISCORD_EPOCH } from '@core/constants';

let increment = 0n;

export const compareSnowflakes = (a: string, b: string) => {
  // Longer ids are bigger, so this is faster than parsing them.
  if (a.length !== b.length) {
    return a.length - b.length;
  }

  if (a === b) {
    return 0;
  }

  return a > b ? 1 : -1;
};

/** Missing ids count as the oldest. */
export const isNewer = (id: string | null | undefined, than: string | null | undefined) => {
  return compareSnowflakes(id ?? '0', than ?? '0') > 0;
};

export const getSnowflakeTime = (id: string) => Number(BigInt(id) >> 22n) + DISCORD_EPOCH;

/** The first id that something made at this time could have. */
export const getSnowflakeAt = (time: number) => String(BigInt(Math.max(time - DISCORD_EPOCH, 0)) << 22n);

/** For marking a message as unread. Some clients only compare the time of ids. */
export const getPreviousSnowflake = (id: string) => getSnowflakeAt(getSnowflakeTime(id) - 1);

/** For nonces. Discord's client makes them the same way. */
export const createSnowflake = (time = Date.now()) => {
  increment = (increment + 1n) & 0xfffn;

  return String((BigInt(time - DISCORD_EPOCH) << 22n) | increment);
};

/** The day of the last visit in a read state. */
export const getDaysSinceEpoch = (time = Date.now()) => Math.ceil((time - DISCORD_EPOCH) / DAY);
