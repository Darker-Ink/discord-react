import type { ChangeEvent } from 'react';
import { readImage } from './readImage';
import styles from './ImageInput.module.css';

export const IMAGE_TYPES = '.jpg,.jpeg,.jfif,.png,.gif,.webp,.avif';

export interface ImageInputProps {
  onChange: (dataUri: string, file: File) => void;
  disabled?: boolean;
  'aria-label': string;
}

/** Covers its positioned parent, so that all of it asks for an image when it's clicked. */
export const ImageInput = ({ onChange, disabled, 'aria-label': label }: ImageInputProps) => {
  const handleChange = async ({ currentTarget: input }: ChangeEvent<HTMLInputElement>) => {
    const file = input.files?.[0];

    // Without this, picking the same file again does nothing.
    input.value = '';

    const image = file && (await readImage(file));

    if (image) {
      onChange(image, file);
    }
  };

  return (
    <input
      type="file"
      accept={IMAGE_TYPES}
      className={styles.input}
      disabled={disabled}
      aria-label={label}
      onChange={(event) => void handleChange(event)}
    />
  );
};
