import { CDN_URL } from '@discord-mana/components';
import { StickerFormatType, type APIStickerItem } from './types';
import styles from './MessageStickers.module.css';

const SIZE = 160;

/** Lottie stickers need a player, so they have no image. */
export const getStickerURL = ({ id, format_type: format }: APIStickerItem, size: number = SIZE) => {
  switch (format) {
    case StickerFormatType.Lottie:
      return null;
    case StickerFormatType.GIF:
      return `${CDN_URL.replace('cdn.discordapp.com', 'media.discordapp.net')}/stickers/${id}.gif?size=${size * 2}`;
    default:
      return `${CDN_URL}/stickers/${id}.png?size=${size * 2}`;
  }
};

const getStickerLabel = ({ name, description }: APIStickerItem) =>
  ['Sticker', name, description].filter((part) => part != null && part !== '').join(', ');

/** A message's stickers, at the client's size. Lottie ones show their name. */
export const MessageStickers = ({ stickers }: { stickers: readonly APIStickerItem[] }) => (
  <div className={styles.stickers}>
    {stickers.map((sticker) => {
      const url = getStickerURL(sticker);
      return url != null ? (
        <img
          key={sticker.id}
          className={styles.sticker}
          src={url}
          alt={getStickerLabel(sticker)}
          title={sticker.name}
          draggable={false}
          width={SIZE}
          height={SIZE}
        />
      ) : (
        <div key={sticker.id} className={styles.stickerName} role="img" aria-label={getStickerLabel(sticker)}>
          {sticker.name}
        </div>
      );
    })}
  </div>
);

MessageStickers.displayName = 'MessageStickers';
