import { useState } from 'react';
import { Field, ImagePlusIcon, LottieAnimation } from 'discord-mana';
import { intl, t } from '@discord/i18n';
import { StickerImage, type StickerImageProps } from '@/shared/components/StickerImage/StickerImage';
import { StickerFailed } from '@/shared/components/StickerImage/StickerFailed';
import styles from './StickerPreview.module.css';

interface StickerPreviewProps {
  /** One that's uploaded already. */
  sticker?: StickerImageProps['sticker'];

  /** A new one. Without any it shows where the sticker goes. */
  url?: string;

  isLottie?: boolean;
}

/** In pixels. */
const SIZE = 160;

const loadAnimation = async (url: string): Promise<unknown> => (await fetch(url)).json();

const Picture = ({ sticker, url, isLottie, label }: StickerPreviewProps & { label: string }) => {
  const [failedUrl, setFailedUrl] = useState<string>();

  if (sticker) {
    return <StickerImage sticker={sticker} size={SIZE} />;
  }

  if (!url) {
    return <ImagePlusIcon size="lg" color="currentColor" aria-label={label} />;
  }

  if (url === failedUrl) {
    return (
      <div className={styles.sticker} role="img" aria-label={intl.string(t.ERROR_LOADING_STICKER)}>
        <StickerFailed size={SIZE} />
      </div>
    );
  }

  return isLottie ? (
    <LottieAnimation key={url} className={styles.sticker} importData={() => loadAnimation(url)} />
  ) : (
    <img className={styles.sticker} src={url} alt="" onError={() => setFailedUrl(url)} />
  );
};

/** What a sticker looks like on a dark and a light background. */
export const StickerPreview = (props: StickerPreviewProps) => (
  <Field label={intl.string(t.GUILD_STICKER_UPLOAD_PREVIEW_TITLE)}>
    <div className={styles.preview}>
      <div className={styles.dark}>
        <Picture {...props} label={intl.string(t.GUILD_STICKER_PREVIEW_IMG_ALT_DARK)} />
      </div>

      <div className={styles.light}>
        <Picture {...props} label={intl.string(t.GUILD_STICKER_PREVIEW_IMG_ALT_LIGHT)} />
      </div>
    </div>
  </Field>
);
