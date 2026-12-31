import type { ChangeEvent } from 'react';
import { FocusRing, UploadIcon } from 'discord-mana';
import { readDataUri } from '@/shared/lib/readDataUri';
import styles from './ThumbnailButton.module.css';

interface ThumbnailButtonProps {
  /** A URL or data URI. */
  image: string | null;

  onChange: (dataUri: string) => void;
  'aria-label': string;
}

/** A small square image to click for another one. */
export const ThumbnailButton = ({ image, onChange, 'aria-label': label }: ThumbnailButtonProps) => {
  const upload = async ({ currentTarget: input }: ChangeEvent<HTMLInputElement>) => {
    const file = input.files?.[0];

    // Without this, picking the same file again does nothing.
    input.value = '';

    if (file) {
      onChange(await readDataUri(file));
    }
  };

  return (
    <FocusRing within>
      <div className={styles.button}>
        {image ? <img className={styles.image} src={image} alt="" /> : <UploadIcon size="md" color="currentColor" />}

        <input
          type="file"
          accept=".jpg,.jpeg,.png"
          className={styles.input}
          aria-label={label}
          onChange={(event) => void upload(event)}
        />
      </div>
    </FocusRing>
  );
};
