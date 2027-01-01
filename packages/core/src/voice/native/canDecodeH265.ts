const VIDEO = {
  contentType: 'video/mp4; codecs="hev1.1.6.L153.B0"',
  width: 1920,
  height: 1080,
  bitrate: 2_000_000,
  framerate: 30,
};

/** Whether the computer has a part for it. Without one it's too slow. */
export const canDecodeH265 = async () => {
  try {
    const { supported, powerEfficient } = await navigator.mediaCapabilities.decodingInfo({
      type: 'file',
      video: VIDEO,
    });

    return supported && powerEfficient;
  } catch {
    return false;
  }
};
