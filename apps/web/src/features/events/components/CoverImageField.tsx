import { useRef } from 'react';
import { Button, Clickable, Field, PencilIcon, Stack, Text, tokens } from 'discord-mana';
import { cropImage } from '@/features/account/lib/imageModals';
import { EventImage } from './EventImage';
import styles from './CoverImageField.module.css';

interface CoverImageFieldProps {
  eventId?: string;

  /** A data URI, or the hash of the image the event has. */
  image: string | null;

  onChange: (image: string | null) => void;
}

const IMAGE_TYPES = '.jpg,.jpeg,.png,.gif,.webp';

export const CoverImageField = ({ eventId = '', image, onChange }: CoverImageFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const chooseFile = () => inputRef.current?.click();

  return (
    <Field label="Cover Image" description="We recommend an image that’s at least 800px wide and 320px tall.">
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_TYPES}
        hidden
        onChange={({ currentTarget: input }) => {
          const file = input.files?.[0];

          // Without this, picking the same file again does nothing.
          input.value = '';

          if (file) {
            void cropImage.open({ file, shape: 'eventCover', onCrop: onChange });
          }
        }}
      />

      {image ? (
        <Stack gap={8}>
          <div className={styles.preview}>
            <EventImage className={styles.image} event={{ id: eventId, image }} size={1024} />

            <Clickable className={styles.change} aria-label="Change Image" onClick={chooseFile}>
              <div className={styles.hint}>
                <Text variant="body-sm/semibold" color="text-overlay-light">
                  Change Image
                </Text>
              </div>

              <div className={styles.pencil}>
                <PencilIcon size="custom" width={18} height={18} color={tokens.unsafe_rawColors.PRIMARY_500} />
              </div>
            </Clickable>
          </div>

          <div>
            <Button size="sm" text="Remove Image" onClick={() => onChange(null)} />
          </div>
        </Stack>
      ) : (
        <div>
          <Button size="sm" text="Upload Cover Image" onClick={chooseFile} />
        </div>
      )}
    </Field>
  );
};
