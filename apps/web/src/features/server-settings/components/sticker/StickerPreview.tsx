import { Field, ImagePlusIcon, LottieAnimation } from 'discord-mana';
import styles from './StickerPreview.module.css';

interface StickerPreviewProps {
  /** Without one it shows where the sticker goes. */
  url?: string;

  isLottie?: boolean;
}

const loadAnimation = async (url: string): Promise<unknown> => (await fetch(url)).json();

const StickerImage = ({ url, isLottie }: StickerPreviewProps) => {
  if (!url) {
    return <ImagePlusIcon size="lg" color="currentColor" />;
  }

  return isLottie ? (
    <LottieAnimation key={url} className={styles.sticker} importData={() => loadAnimation(url)} />
  ) : (
    <img className={styles.sticker} src={url} alt="" />
  );
};

/** What a sticker looks like on a dark and a light background. */
export const StickerPreview = (props: StickerPreviewProps) => (
  <Field label="Preview">
    <div className={styles.preview}>
      <div className={styles.dark}>
        <StickerImage {...props} />
      </div>

      <div className={styles.light}>
        <StickerImage {...props} />
      </div>
    </div>
  </Field>
);
