import { intl, t } from '@discord-react/intl';
import { getEmojiFileURL } from '@/shared/lib/cdn';
import { UserError } from '@/features/modals';
import { isAnimated } from '@/shared/components/ImageCropper/gif/cropAnimation';

export const MIN_EMOJI_NAME_LENGTH = 2;
export const MAX_EMOJI_NAME_LENGTH = 32;

/** 256 KB. */
const MAX_EMOJI_SIZE = 256 * 1024;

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

/** Only letters, digits and underscores are allowed. */
export const cleanEmojiName = (name: string) => name.replaceAll(/\s/g, '_').replaceAll(/\W/g, '');

export const getFileEmojiName = (file: File) => {
  const name = cleanEmojiName(file.name.replace(/\.\w+$/, '')).slice(0, MAX_EMOJI_NAME_LENGTH);

  return name.length < MIN_EMOJI_NAME_LENGTH ? 'emoji' : name;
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

const shrink = async (blob: Blob) => {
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
    return shrink(blob);
  }

  if (blob.size > MAX_EMOJI_SIZE) {
    throw new UserError(intl.formatToPlainString(t.EMOJI_TOO_BIG, { maxSize: MAX_EMOJI_SIZE / 1024 }));
  }

  return dataUri;
};
