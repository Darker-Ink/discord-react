const MAX = 100;

/** Loudness isn't heard evenly, so the lower half of a slider gets more room. */
const CURVE = 2.8;

/** What a slider shows for a volume, both in percent. */
export const toSliderValue = (volume: number) => MAX * Math.min(volume / MAX, 1) ** (1 / CURVE);

export const fromSliderValue = (value: number) => MAX * (value / MAX) ** CURVE;
