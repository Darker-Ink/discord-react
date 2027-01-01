import { ExpressionLimits } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { UserError } from '@/features/modals';

export const STICKER_EXTENSIONS = ['png', 'apng', 'gif', 'jpeg', 'jpg'];

/** Only verified and partnered servers can upload Lottie animations. */
export const LOTTIE_EXTENSION = 'json';

export const isLottieFile = ({ name }: File) => name.toLowerCase().endsWith(`.${LOTTIE_EXTENSION}`);

const STICKER_SIZE = 320;

/** An animated PNG has this chunk before its first picture. */
const isAnimatedPng = async (file: File) => {
  const text = new TextDecoder('latin1').decode(await file.arrayBuffer());
  const animation = text.indexOf('acTL');

  return animation !== -1 && animation < text.indexOf('IDAT');
};

/** Fits the whole image in a sticker, on a transparent background. */
const resizeImage = async (file: File) => {
  const image = await createImageBitmap(file).catch(() => {
    throw new UserError(intl.string(t.GUILD_STICKER_INVALID_FILE));
  });

  const scale = STICKER_SIZE / Math.max(image.width, image.height);
  const width = image.width * scale;
  const height = image.height * scale;

  const canvas = new OffscreenCanvas(STICKER_SIZE, STICKER_SIZE);
  const context = canvas.getContext('2d')!;

  context.imageSmoothingQuality = 'high';
  context.drawImage(image, (STICKER_SIZE - width) / 2, (STICKER_SIZE - height) / 2, width, height);
  image.close();

  const blob = await canvas.convertToBlob({ type: 'image/png' });

  return new File([blob], file.name.replace(/\.\w+$/, '.png'), { type: 'image/png' });
};

/** Discord doesn't take JPEGs as stickers, and big still images can be made smaller. */
export const prepareSticker = async (file: File) => {
  const isTooBigPng = file.type === 'image/png' && file.size > ExpressionLimits.StickerFile;

  if (file.type === 'image/jpeg' || (isTooBigPng && !(await isAnimatedPng(file)))) {
    return resizeImage(file);
  }

  return file;
};

/** The biggest file that can be a sticker, like `512KB`. */
export const formatStickerLimit = () =>
  intl.formatToPlainString(t.FILE_SIZE_KB_NO_SPACE, { size: ExpressionLimits.StickerFile / 1024 });
