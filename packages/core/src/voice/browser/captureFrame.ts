const JPEG_QUALITY = 0.8;

const scaleDown = ({ videoWidth, videoHeight }: HTMLVideoElement, maxWidth: number, maxHeight: number) => {
  const scale = Math.min(1, maxWidth / videoWidth, maxHeight / videoHeight);

  return { width: Math.round(videoWidth * scale), height: Math.round(videoHeight * scale) };
};

/** See `VoiceBrowser`. */
export const captureFrame = async (track: MediaStreamTrack, maxWidth: number, maxHeight: number) => {
  const video = document.createElement('video');
  const canvas = document.createElement('canvas');

  video.muted = true;
  video.srcObject = new MediaStream([track]);

  try {
    await video.play();

    if (video.videoWidth === 0) {
      return null;
    }

    Object.assign(canvas, scaleDown(video, maxWidth, maxHeight));
    canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);

    return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
  } catch {
    return null;
  } finally {
    video.pause();
    video.srcObject = null;
  }
};
