import { intl, t } from '@discord-react/intl';
import { defineAlert } from '@/features/modals';
import { readDataUri } from '@/shared/lib/readDataUri';

const imageFailed = defineAlert(() => ({
  title: intl.string(t.PREMIUM_ALERT_ERROR_TITLE),
  subtitle: intl.string(t.UNABLE_TO_PROCESS_IMAGE),
  role: 'dialog',
  buttonText: intl.string(t.GOT_IT),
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
