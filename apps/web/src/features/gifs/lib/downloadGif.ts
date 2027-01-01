import type { ShownGif } from './gifs';

/** Only an image can be cropped, and many GIFs play as a video. */
export const downloadGif = async ({ src, imageSrc = src }: ShownGif) => {
  const response = await fetch(new URL(imageSrc, location.href));

  if (!response.ok) {
    throw new Error(`The GIF couldn't be downloaded: ${response.status}`);
  }

  const image = await response.blob();
  const type = image.type || 'image/gif';

  return new File([image], `selected.${type.split('/')[1]}`, { type });
};
