import type { SoundMeter } from '@core/voice/browser';

const INTERVAL = 20;

/** How long it still counts after the last loud moment, so words aren't cut off. */
const TRAILING_CHECKS = 20;

interface VoiceActivityOptions {
  meter: SoundMeter;

  /** In decibels. What's louder is a voice. */
  getThreshold: () => number;

  onChange: (isSpeaking: boolean) => void;
}

/** Listens for when the user speaks. */
export const createVoiceActivity = ({ meter, getThreshold, onChange }: VoiceActivityOptions) => {
  let quietChecks = TRAILING_CHECKS;

  const timer = setInterval(() => {
    quietChecks = meter.getPeak() > getThreshold() ? 0 : quietChecks + 1;
    onChange(quietChecks < TRAILING_CHECKS);
  }, INTERVAL);

  return {
    stop: () => {
      clearInterval(timer);
      meter.destroy();
    },
  };
};
