// The animations of the account panel and calls, each loaded when it's first shown.
const load = (animation: Promise<{ default: object }>) => animation.then((module) => module.default);

/** The mute button. */
export const loadMicrophoneAnimation = () => load(import('./microphone.json'));
/** The deafen button. */
export const loadHeadphonesAnimation = () => load(import('./headphones.json'));
/** The settings button. */
export const loadSettingsAnimation = () => load(import('./settings.json'));
/** The camera button of a call. */
export const loadCameraAnimation = () => load(import('./camera.json'));
/** The button that shares the screen in a call. */
export const loadScreenShareAnimation = () => load(import('./screen-share.json'));
/** The soundboard button of a call. */
export const loadSoundboardAnimation = () => load(import('./soundboard.json'));
/** The button that leaves a call. */
export const loadDisconnectAnimation = () => load(import('./disconnect.json'));
