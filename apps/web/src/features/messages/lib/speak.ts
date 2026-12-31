/** Reads it out with the voice of the system. Speaking again stops what was still being read. */
export const speak = (text: string) => {
  speechSynthesis.cancel();
  speechSynthesis.speak(new SpeechSynthesisUtterance(text));
};
