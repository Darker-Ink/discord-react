import type { RtcPing, RtcQuality } from '@core/types';

const MAX_PINGS = 200;

/** In milliseconds and percent. Worse than these is an average or bad connection. */
const PING_LIMITS = { fine: 250, average: 500 };
const LOSS_LIMITS = { fine: 5, average: 10 };

export const addPing = (pings: RtcPing[], value: number): RtcPing[] => {
  return [...pings.slice(1 - MAX_PINGS), { time: Date.now(), value }];
};

/** Unknown before the first ping. */
export const getQuality = (pings: RtcPing[], lossRate: number | null): RtcQuality => {
  const ping = pings.at(-1)?.value;
  const loss = lossRate ?? 0;

  if (ping === undefined) {
    return 'unknown';
  }

  if (ping > PING_LIMITS.average || loss > LOSS_LIMITS.average) {
    return 'bad';
  }

  return ping > PING_LIMITS.fine || loss > LOSS_LIMITS.fine ? 'average' : 'fine';
};

/** In milliseconds. Null without any. */
export const getAveragePing = (pings: RtcPing[]) => {
  return pings.length > 0 ? pings.reduce((sum, { value }) => sum + value, 0) / pings.length : null;
};
