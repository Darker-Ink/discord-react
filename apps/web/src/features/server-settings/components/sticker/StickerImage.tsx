import type { Sticker } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { StickerFormatType } from 'discord-api-types/v10';
import { getStickerURL, LottieAnimation } from 'discord-mana';
import { getStickerAnimationURL } from '@/shared/lib/cdn';

const loadAnimation = async (stickerId: string): Promise<unknown> => {
  const response = await fetch(getStickerAnimationURL(stickerId));

  return response.json();
};

interface StickerImageProps {
  sticker: Sticker;

  /** In pixels. */
  size: number;
}

export const StickerImage = ({ sticker, size }: StickerImageProps) => {
  const { id, name, description, format_type: format } = sticker;

  const label = intl.formatToPlainString(t.STICKER_A11Y_LABEL, {
    stickerName: description ? `${name}, ${description}` : name,
  });

  return (
    <div role="img" aria-label={label} style={{ width: size, height: size }}>
      {format === StickerFormatType.Lottie ? (
        <LottieAnimation importData={() => loadAnimation(id)} />
      ) : (
        <img src={getStickerURL(sticker, size) ?? undefined} width={size} height={size} alt="" draggable={false} />
      )}
    </div>
  );
};
