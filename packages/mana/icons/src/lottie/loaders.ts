// The account panel's animations, each loaded when it's first shown.
const load = (animation: Promise<{ default: object }>) => animation.then((module) => module.default);

/** The mute button. */
export const loadMicrophoneAnimation = () => load(import('./microphone.json'));
/** The deafen button. */
export const loadHeadphonesAnimation = () => load(import('./headphones.json'));
/** The settings button. */
export const loadSettingsAnimation = () => load(import('./settings.json'));
