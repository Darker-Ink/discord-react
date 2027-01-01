import { accessibility } from '@discord-react/settings';

// What the browser allows.
const MIN_RATE = 0.1;

interface SpeakOptions {
  /** Also when it's stopped. */
  onEnd?: () => void;
}

export const stopSpeaking = () => speechSynthesis.cancel();

/** Reads it out with the voice of the system. Speaking again stops what was still being read. */
export const speak = (text: string, { onEnd }: SpeakOptions = {}) => {
  const utterance = new SpeechSynthesisUtterance(text);

  utterance.rate = Math.max(accessibility.get('speechRate'), MIN_RATE);
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  stopSpeaking();
  speechSynthesis.speak(utterance);
};
