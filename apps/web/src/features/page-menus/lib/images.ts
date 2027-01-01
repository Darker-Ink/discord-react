import { intl, t } from '@discord/i18n';
import { getOriginalMediaUrl, isDiscordAssetUrl, showToast } from 'discord-mana';

/** These go to the clipboard the way they are, and the others as PNG. */
const COPYABLE = new Set(['jpg', 'jpeg', 'jfif', 'png', 'webp', 'avif']);

const SAVEABLE = new Set([...COPYABLE, 'gif', 'tiff', 'bmp']);

/** Like `png`. Null when the address doesn't say. */
const getFormat = (link: string) => {
  const { pathname, searchParams } = new URL(link);
  const ending = pathname.split('/').at(-1)?.split('.').slice(1).at(-1);

  return (searchParams.get('format') ?? ending)?.toLowerCase() ?? null;
};

const isIn = (formats: Set<string>, link: string) => {
  const format = getFormat(link);

  return isDiscordAssetUrl(link) && (format === null || formats.has(format));
};

export const canCopyImage = (link: string) => isIn(COPYABLE, link);

export const canSaveImage = (link: string) => isIn(SAVEABLE, link);

const download = async (link: string) => {
  const response = await fetch(getOriginalMediaUrl(link, 'png'));

  if (!response.ok) {
    throw new Error(`No picture: ${response.status}`);
  }

  return response.blob();
};

const toPng = async (image: Blob) => {
  const bitmap = await createImageBitmap(image);
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);

  canvas.getContext('2d')?.drawImage(bitmap, 0, 0);
  bitmap.close();

  return canvas.convertToBlob({ type: 'image/png' });
};

export const writeImage = async (link: string) => {
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': download(link).then(toPng) })]);
};

export const copyImage = async (link: string) => {
  try {
    await writeImage(link);
    showToast({ text: intl.string(t.COPIED_IMAGE), variant: 'success' });
  } catch {
    showToast({ text: intl.string(t.ERROR_COPYING_IMAGE), variant: 'critical' });
  }
};

const getFileName = (link: string) => {
  const name = decodeURIComponent(new URL(link).pathname.split('/').at(-1) || 'unknown');
  const format = new URL(link).searchParams.get('format');

  if (format) {
    return `${name.replace(/\.[^.]+$/, '')}.${format}`;
  }

  return name.includes('.') ? name : `${name}.png`;
};

export const saveImage = async (link: string) => {
  try {
    const original = getOriginalMediaUrl(link, 'png');
    const content = await (await download(link)).arrayBuffer();
    const isSaved = await window.desktop?.files.save(getFileName(original), content);

    if (isSaved) {
      showToast({ text: intl.string(t.TOAST_IMAGE_SAVED), variant: 'success' });
    }
  } catch {
    showToast({ text: intl.string(t.ERROR_SAVING_IMAGE), variant: 'critical' });
  }
};
