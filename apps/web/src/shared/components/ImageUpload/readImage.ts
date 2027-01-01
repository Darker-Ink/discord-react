import { defineAlert } from '@/features/modals';
import { readDataUri } from '@/shared/lib/readDataUri';

const imageFailed = defineAlert(() => ({
  title: 'Oops, something went wrong...',
  subtitle: 'Unable to process image',
  role: 'dialog',
  buttonText: 'Got It',
}));

/** The file as a data URI. When the browser can't show it as an image it tells them, and gives null. */
export const readImage = async (file: File) => {
  const dataUri = await readDataUri(file);
  const image = new Image();

  image.src = dataUri;

  try {
    await image.decode();

    return dataUri;
  } catch {
    void imageFailed.open();

    return null;
  }
};
