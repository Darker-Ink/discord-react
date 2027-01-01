import type { RtcPing } from '@discord/core';

const STEPS = [1, 2, 5];

/** A round step, so that two of them hold the value: 20 for 35, 200 for 400. */
export const getScaleStep = (value: number) => {
  for (let power = 1; ; power *= 10) {
    const step = STEPS.find((base) => base * power * 2 >= value);

    if (step !== undefined) {
      return step * power;
    }
  }
};

/** The value at each second before now, the oldest first. It stays until there's a new one. */
export const samplePings = (pings: RtcPing[], seconds: number, now: number) => {
  let next = 0;
  let value = 0;

  return Array.from({ length: seconds }, (_, index) => {
    const time = now - (seconds - 1 - index) * 1000;

    while (next < pings.length && pings[next].time <= time) {
      value = pings[next].value;
      next += 1;
    }

    return value;
  });
};

/** The full minutes in the last `seconds`, as the place where they are and the time. */
export const getMinutes = (seconds: number, now: number) => {
  const minute = 60_000;
  const first = Math.ceil((now - seconds * 1000) / minute) * minute;
  const count = Math.max(0, Math.floor((now - first) / minute) + 1);

  return Array.from({ length: count }, (_, index) => {
    const time = first + index * minute;

    return { time, x: seconds - (now - time) / 1000 };
  });
};
