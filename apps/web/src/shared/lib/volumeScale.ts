const MAX = 100;

/** How far sliders for what the user hears go. Browsers can't play anything louder than it is. */
export const MAX_SLIDER_VOLUME = window.desktop ? 2 * MAX : MAX;

/** Loudness isn't heard evenly, so the lower half of a slider gets more room. */
const CURVE = 2.8;

/** Above 100 percent, twice as far on the slider is this much louder, in decibels. */
const DECIBELS = 6;

/** What a slider shows for a volume, both in percent. */
export const toSliderValue = (volume: number) => {
  const ratio = volume / MAX;

  return MAX * (ratio < 1 ? ratio ** (1 / CURVE) : 1 + (20 * Math.log10(ratio)) / DECIBELS);
};

export const fromSliderValue = (value: number) => {
  const ratio = value / MAX;

  return MAX * (ratio < 1 ? ratio ** CURVE : 10 ** (((ratio - 1) * DECIBELS) / 20));
};
