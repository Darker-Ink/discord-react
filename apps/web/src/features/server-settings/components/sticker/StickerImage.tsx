import type { Sticker } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { StickerFormatType } from 'discord-api-types/v10';
import { getStickerURL, LottieAnimation, StickerSadIcon, Text } from 'discord-mana';
import { useState } from 'react';
import { getStickerAnimationURL } from '@/shared/lib/cdn';
import styles from './StickerImage.module.css';

const loadAnimation = async (stickerId: string): Promise<unknown> => {
  const response = await fetch(getStickerAnimationURL(stickerId));

  return response.json();
};

export interface StickerImageProps {
  sticker: Pick<Sticker, 'id' | 'name' | 'description' | 'format_type'>;

  /** In pixels. */
  size: number;
}

export const StickerImage = ({ sticker, size }: StickerImageProps) => {
  const [hasFailed, setFailed] = useState(false);
  const { id, name, description, format_type: format } = sticker;

  const label = intl.formatToPlainString(t.STICKER_A11Y_LABEL, {
    stickerName: description ? `${name}, ${description}` : name,
  });

  const renderPicture = () => {
    if (hasFailed) {
      return (
        <div className={styles.failed}>
          <StickerSadIcon size="custom" width={20} height={20} color="var(--text-default)" />

          <Text variant="body-sm/normal" color="text-default">
            {intl.string(t.STICKER_ASSET_LOAD_ERROR)}
          </Text>
        </div>
      );
    }

    if (format === StickerFormatType.Lottie) {
      return <LottieAnimation importData={() => loadAnimation(id)} />;
    }

    return (
      <img
        src={getStickerURL(sticker, size) ?? undefined}
        width={size}
        height={size}
        alt=""
        draggable={false}
        onError={() => setFailed(true)}
      />
    );
  };

  return (
    <div
      role="img"
      aria-label={hasFailed ? intl.string(t.ERROR_LOADING_STICKER) : label}
      style={{ width: size, height: size }}
    >
      {renderPicture()}
    </div>
  );
};
