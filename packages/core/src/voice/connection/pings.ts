import type { RtcPing, RtcQuality } from '@core/types';

const MAX_PINGS = 200;

/** In milliseconds. Worse than these is an average or bad connection. */
const LIMITS = { fine: 250, average: 500 };

export const addPing = (pings: RtcPing[], value: number): RtcPing[] => {
  return [...pings.slice(1 - MAX_PINGS), { time: Date.now(), value }];
};

export const getPingQuality = (ping: number): RtcQuality => {
  return ping > LIMITS.average ? 'bad' : ping > LIMITS.fine ? 'average' : 'fine';
};

/** In milliseconds. Null without any. */
export const getAveragePing = (pings: RtcPing[]) => {
  return pings.length > 0 ? pings.reduce((sum, { value }) => sum + value, 0) / pings.length : null;
};
