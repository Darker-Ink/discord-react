import { MinLength, ExpressionLimits, HttpStatus, ErrorCode, APIError } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { getEmojiFileURL } from '@/shared/lib/cdn';
import { UserError } from '@/features/modals';
import { isAnimated } from '@/shared/components/ImageCropper/gif/cropAnimation';

const EMOJI_SIZE = 128;

export interface ServerEmoji {
  id: string;
  name: string;
  animated?: boolean;
}

export interface EmojiSource {
  file: File;
  isAnimated: boolean;
}

/** Only letters, digits and underscores are allowed. Names that are too short get underscores. */
export const fixEmojiName = (name: string) => {
  return name.replaceAll(/\W/g, '').slice(0, ExpressionLimits.EmojiName).padEnd(MinLength.EmojiName, '_');
};

/** For while someone types. The first letter is left alone, so that it doesn't get an underscore. */
export const cleanEmojiName = (name: string) => {
  const withoutSpaces = name.replaceAll(/\s/g, '_');

  return withoutSpaces.length < MinLength.EmojiName ? withoutSpaces : fixEmojiName(withoutSpaces);
};

export const getFileEmojiName = (file: File) => fixEmojiName(file.name.replace(/\.[^.]*$/, ''));

/** Discord's error codes for an upload. */
const NO_SLOTS_CODES: number[] = [ErrorCode.TooManyEmojis, ErrorCode.TooManyAnimatedEmojis];
const TOO_BIG_CODES: number[] = [ErrorCode.InvalidFormBody, ErrorCode.UploadTooLarge];

const describeTooBig = () => intl.formatToPlainString(t.EMOJI_TOO_BIG, { maxSize: ExpressionLimits.EmojiFile / 1024 });

/** What to say about an error while uploading. */
export const describeEmojiError = (error: unknown) => {
  if (error instanceof UserError) {
    return error.message;
  }

  if (!(error instanceof APIError)) {
    return intl.string(t.GENERIC_ERROR_TITLE);
  }

  if (error.status === HttpStatus.TooManyRequests) {
    return intl.string(t.UPLOAD_ERROR_RATE_LIMIT);
  }

  if (NO_SLOTS_CODES.includes(error.code)) {
    return intl.string(t.EMOJI_STUDIO_TOO_MANY_EMOJI);
  }

  if (TOO_BIG_CODES.includes(error.code)) {
    return describeTooBig();
  }

  return intl.string(
    error.code === ErrorCode.CannotResizeImage ? t.UPLOAD_ERROR_RESIZE_ANIMATED : t.GENERIC_ERROR_TITLE,
  );
};

const downloadEmoji = async ({ id, name, animated }: ServerEmoji) => {
  const extension = animated ? 'gif' : 'png';
  const response = await fetch(getEmojiFileURL(id, extension, EMOJI_SIZE));

  if (!response.ok) {
    throw new UserError(intl.string(t.EMOJI_STUDIO_ERROR_IMAGE_DATA));
  }

  return new File([await response.blob()], `${name}.${extension}`, { type: `image/${extension}` });
};

/** The image to edit: a new one, or that of an emoji. */
export const loadEmojiSource = async (image: File | ServerEmoji): Promise<EmojiSource> => {
  const file = image instanceof File ? image : await downloadEmoji(image);

  return { file, isAnimated: await isAnimated(file) };
};

/** A still picture in the size of an emoji, as a data URI. */
export const shrinkEmoji = async (blob: Blob) => {
  const image = await createImageBitmap(blob);
  const canvas = document.createElement('canvas');

  canvas.width = EMOJI_SIZE;
  canvas.height = EMOJI_SIZE;

  const context = canvas.getContext('2d')!;

  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, EMOJI_SIZE, EMOJI_SIZE);
  image.close();

  return canvas.toDataURL('image/png');
};

/** Makes a cropped image as small as an emoji. Animated ones stay as they are. */
export const createEmojiImage = async (dataUri: string, isMoving: boolean) => {
  const blob = await (await fetch(dataUri)).blob();

  if (!isMoving) {
    return shrinkEmoji(blob);
  }

  if (blob.size > ExpressionLimits.EmojiFile) {
    throw new UserError(describeTooBig());
  }

  return dataUri;
};
