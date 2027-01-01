import { intl, t } from '@discord/i18n';
import { CircleXIcon, Clickable } from 'discord-mana';
import { useState } from 'react';
import { useAttachedSticker } from '@/features/composer/hooks/useAttachedSticker';
import { removeSticker } from '@/features/composer/lib/composerStore';
import { StickerImage } from '@/shared/components/StickerImage/StickerImage';
import styles from './AttachedSticker.module.css';

/** In pixels. */
const SIZE = 48;

/** The sticker that goes with the next message, above its text. */
export const AttachedSticker = ({ listId }: { listId: string }) => {
  const sticker = useAttachedSticker(listId);
  const [isFocused, setFocused] = useState(false);

  if (!sticker) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.sticker}>
        <Clickable
          className={styles.remove}
          aria-label={intl.formatToPlainString(t.GUILD_STICKER_A11Y_REMOVE_STICKER, { name: sticker.name })}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onClick={() => removeSticker(listId)}
        >
          <CircleXIcon size="xs" color="currentColor" />
        </Clickable>

        <StickerImage sticker={sticker} size={SIZE} isHovered={isFocused} />
      </div>
    </div>
  );
};
