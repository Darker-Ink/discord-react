import { intl, t } from '@discord-react/intl';
import { FocusRing, Text } from 'discord-mana';
import { ImageInput } from './ImageInput';
import { UploadPlaceholder } from './UploadPlaceholder';
import styles from './ImageUpload.module.css';

export interface ImageUploadProps {
  /** A URL or data URI. Null shows the dashed circle. */
  image: string | null;

  onChange: (dataUri: string, file: File) => void;

  /** Read out by screen readers, like "Upload a Server Icon". */
  'aria-label': string;
}

/** A round button that asks for an image. */
export const ImageUpload = ({ image, onChange, 'aria-label': label }: ImageUploadProps) => {
  return (
    <FocusRing within>
      <div className={styles.container}>
        {image ? (
          <img className={styles.image} src={image} alt={intl.string(t.GUILD_CREATE_UPLOAD_ICON_PREVIEW_ALT_TEXT)} />
        ) : (
          <>
            <UploadPlaceholder />

            <Text className={styles.label} variant="body-xs/semibold" color="none" aria-hidden>
              {intl.string(t.UPLOAD)}
            </Text>
          </>
        )}

        <ImageInput onChange={onChange} aria-label={label} />
      </div>
    </FocusRing>
  );
};
