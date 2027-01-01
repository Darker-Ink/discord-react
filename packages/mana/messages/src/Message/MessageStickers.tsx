import { Fragment } from 'react';
import { CDN_URL } from '@discord-mana/components';
import { useMediaContext } from '../media/MediaContext';
import { useMessageI18n } from './messageI18n';
import { getStickerLabel } from './stickerLabel';
import { StickerFormatType, type APIStickerItem } from './types';
import styles from './MessageStickers.module.css';

const SIZE = 160;

/** A function, because `setCDNEndpoints` can still change where the CDN is. */
const getMediaURL = () => CDN_URL.replace('cdn.discordapp.com', 'media.discordapp.net');

/** Lottie stickers need a player, so they have no image. */
export const getStickerURL = (
  { id, format_type: format }: APIStickerItem,
  size: number = SIZE,
  { isStill = false }: { isStill?: boolean } = {},
) => {
  const scale = Math.min(2, Math.ceil(globalThis.devicePixelRatio ?? 1));
  const query = `size=${size * scale}`;

  switch (format) {
    case StickerFormatType.Lottie:
      return null;
    case StickerFormatType.GIF:
      return `${getMediaURL()}/stickers/${id}.${isStill ? 'png' : 'gif'}?${query}`;
    case StickerFormatType.APNG:
      return `${getMediaURL()}/stickers/${id}.png?${query}${isStill ? '&passthrough=false' : ''}`;
    default:
      return `${getMediaURL()}/stickers/${id}.webp?${query}&quality=lossless`;
  }
};

/** A message's stickers, at the client's size. Lottie ones show their name, unless the app can draw them. */
export const MessageStickers = ({ stickers }: { stickers: readonly APIStickerItem[] }) => {
  const i18n = useMessageI18n();
  const { renderSticker } = useMediaContext();
  return (
    <div className={styles.stickers}>
      {stickers.map((sticker) => {
        if (renderSticker != null) return <Fragment key={sticker.id}>{renderSticker(sticker, SIZE)}</Fragment>;
        const url = getStickerURL(sticker);
        return url != null ? (
          <img
            key={sticker.id}
            className={styles.sticker}
            src={url}
            alt={getStickerLabel(sticker, i18n)}
            title={sticker.name}
            draggable={false}
            width={SIZE}
            height={SIZE}
          />
        ) : (
          <div key={sticker.id} className={styles.stickerName} role="img" aria-label={getStickerLabel(sticker, i18n)}>
            {sticker.name}
          </div>
        );
      })}
    </div>
  );
};

MessageStickers.displayName = 'MessageStickers';
