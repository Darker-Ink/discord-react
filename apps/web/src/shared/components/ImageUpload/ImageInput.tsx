import type { ChangeEvent } from 'react';
import { readDataUri } from '@/shared/lib/readDataUri';
import styles from './ImageInput.module.css';

const IMAGE_TYPES = '.jpg,.jpeg,.png,.gif,.webp,.avif';

export interface ImageInputProps {
  onChange: (dataUri: string) => void;
  'aria-label': string;
}

/** Covers its positioned parent, so that all of it asks for an image when it's clicked. */
export const ImageInput = ({ onChange, 'aria-label': label }: ImageInputProps) => {
  const handleChange = async ({ currentTarget: input }: ChangeEvent<HTMLInputElement>) => {
    const file = input.files?.[0];

    // Without this, picking the same file again does nothing.
    input.value = '';

    if (file) {
      onChange(await readDataUri(file));
    }
  };

  return (
    <input
      type="file"
      accept={IMAGE_TYPES}
      className={styles.input}
      aria-label={label}
      onChange={(event) => void handleChange(event)}
    />
  );
};
