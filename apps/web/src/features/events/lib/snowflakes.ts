import { getSnowflakeTime } from '@discord-react/core';

const DISCORD_EPOCH = 1_420_070_400_000;

/** One event of a series is identified by the time it was first planned for, as an id. */
export const createIdFromDate = (date: Date) => {
  const seconds = Math.floor(date.getTime() / 1000);

  return String(BigInt(seconds * 1000 - DISCORD_EPOCH) << 22n);
};

export const getDateFromId = (id: string) => new Date(getSnowflakeTime(id));
