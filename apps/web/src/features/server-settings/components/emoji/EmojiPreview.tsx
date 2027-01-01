import { Field } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import type { ImageCrop } from '@/shared/components/ImageCropper';
import styles from './EmojiPreview.module.css';

interface EmojiPreviewProps {
  crop: ImageCrop;
}

interface CroppedImageProps extends EmojiPreviewProps {
  size: number;
  label: string;
}

/** The part of the image that stays, without waiting for the real thing to be made. */
const CroppedImage = ({ crop, size, label }: CroppedImageProps) => {
  const { layout, source, state } = crop;

  if (!layout) {
    return <div className={styles.placeholder} style={{ width: size, height: size }} />;
  }

  const scale = size / layout.crop.width;

  return (
    <div className={styles.image} style={{ width: size, height: size }}>
      <img
        src={source}
        alt={label}
        style={{
          width: layout.image.width * scale,
          height: layout.image.height * scale,
          translate: `calc(-50% + ${layout.position.x * scale}px) calc(-50% + ${layout.position.y * scale}px)`,
          rotate: `${state.rotation}deg`,
          scale: state.isFlipped ? '-1 1' : undefined,
        }}
      />
    </div>
  );
};

/** What an emoji looks like as a reaction, and on its own in a message. */
export const EmojiPreview = ({ crop }: EmojiPreviewProps) => (
  <Field label={intl.string(t.EMOJI_STUDIO_PREVIEW)}>
    <ul className={styles.previews}>
      <li className={styles.preview}>
        <div className={styles.reaction}>
          <CroppedImage crop={crop} size={20} label={intl.string(t.EMOJI_STUDIO_PREVIEW_REACTION)} />
          <span className={styles.count}>6</span>
        </div>
      </li>

      <li className={styles.preview}>
        <CroppedImage crop={crop} size={48} label={intl.string(t.EMOJI_STUDIO_PREVIEW_JUMBO)} />
      </li>
    </ul>
  </Field>
);
