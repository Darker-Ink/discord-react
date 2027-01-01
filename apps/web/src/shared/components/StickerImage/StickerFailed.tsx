import { intl, t } from '@discord/i18n';
import { StickerSadIcon, Text } from 'discord-mana';
import styles from './StickerFailed.module.css';

/** Smaller ones have no space for the text, in pixels. */
const MIN_TEXT_SIZE = 33;

/** In place of a sticker whose picture can't be shown. */
export const StickerFailed = ({ size }: { size: number }) => (
  <div className={styles.failed}>
    <StickerSadIcon size="custom" width={20} height={20} color="var(--text-default)" />

    {size >= MIN_TEXT_SIZE && (
      <Text variant="body-sm/normal" color="text-default">
        {intl.string(t.STICKER_ASSET_LOAD_ERROR)}
      </Text>
    )}
  </div>
);
