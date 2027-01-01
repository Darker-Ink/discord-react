import type { LoadEncryption } from '@discord/core';

/** Frames can only be changed on their way in newer browsers. */
const canTransformFrames = () => {
  return (
    'RTCRtpSender' in globalThis &&
    ('transform' in RTCRtpSender.prototype || 'createEncodedStreams' in RTCRtpSender.prototype)
  );
};

/** For `createClient`. The library is large, so it's only loaded for the first call. */
export const loadEncryption: LoadEncryption = async () => {
  if (!canTransformFrames() || !('WebAssembly' in globalThis)) {
    return null;
  }

  const { createLibrary } = await import('./createLibrary');

  return createLibrary();
};
