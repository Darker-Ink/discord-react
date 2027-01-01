import type { FlaggedMessage } from '@discord/core';
import { useEffect, useState } from 'react';
import { isImage, type MediaSize } from '@/features/settings/pages/account/lib/evidence';

const getImageSize = async (url: string): Promise<MediaSize> => {
  const image = new Image();

  image.src = url;
  await image.decode();

  return { width: image.naturalWidth, height: image.naturalHeight };
};

const getVideoSize = (url: string) =>
  new Promise<MediaSize>((resolve, reject) => {
    const video = document.createElement('video');

    video.onloadedmetadata = () => resolve({ width: video.videoWidth, height: video.videoHeight });
    video.onerror = reject;
    video.src = url;
  });

/** Discord doesn't say how big they are. Undefined while it's finding out, and empty when one of them is gone. */
export const useMediaSizes = (attachments: FlaggedMessage['attachments']) => {
  const [sizes, setSizes] = useState<MediaSize[]>();

  useEffect(() => {
    let isGone = false;

    const load = attachments.map(({ url, filename }) => (isImage(filename) ? getImageSize(url) : getVideoSize(url)));

    void Promise.all(load)
      .catch(() => [])
      .then((loaded) => !isGone && setSizes(loaded));

    return () => {
      isGone = true;
    };
  }, [attachments]);

  return sizes;
};
