import { Field } from 'discord-mana';
import type { ImageCrop } from '@/shared/components/ImageCropper';
import styles from './EmojiPreview.module.css';

interface EmojiPreviewProps {
  crop: ImageCrop;
}

/** The part of the image that stays, without waiting for the real thing to be made. */
const CroppedImage = ({ crop, size }: EmojiPreviewProps & { size: number }) => {
  const { layout, source, state } = crop;
  const scale = layout ? size / layout.crop.width : 0;

  return (
    <div className={styles.image} style={{ width: size, height: size }}>
      {layout && (
        <img
          src={source}
          alt=""
          style={{
            width: layout.image.width * scale,
            height: layout.image.height * scale,
            translate: `calc(-50% + ${layout.position.x * scale}px) calc(-50% + ${layout.position.y * scale}px)`,
            rotate: `${state.rotation}deg`,
          }}
        />
      )}
    </div>
  );
};

/** What an emoji looks like as a reaction, and on its own in a message. */
export const EmojiPreview = ({ crop }: EmojiPreviewProps) => (
  <Field label="Preview">
    <div className={styles.previews}>
      <div className={styles.preview}>
        <div className={styles.reaction}>
          <CroppedImage crop={crop} size={20} />
          <span className={styles.count}>6</span>
        </div>
      </div>

      <div className={styles.preview}>
        <CroppedImage crop={crop} size={48} />
      </div>
    </div>
  </Field>
);
