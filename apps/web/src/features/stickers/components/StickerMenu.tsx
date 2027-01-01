import type { Sticker } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { getStickerURL, Menu, MenuGroup, MenuItem } from 'discord-mana';
import { setFavoriteSticker } from '@/features/stickers/lib/favoriteStickers';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { getStickerAnimationURL } from '@/shared/lib/cdn';

interface StickerMenuProps {
  sticker: Sticker;
  isFavorite: boolean;
  onClose: () => void;
}

/** What a right click on a sticker in the picker opens. */
export const StickerMenu = ({ sticker, isFavorite, onClose }: StickerMenuProps) => {
  const isDeveloper = useDeveloperMode();
  const copyIdItem = useCopyIdItem(intl.string(t.COPY_ID_STICKER), sticker.id);

  const copyLink = () => {
    void navigator.clipboard.writeText(getStickerURL(sticker) ?? getStickerAnimationURL(sticker.id));
  };

  return (
    <Menu
      navId="expression-picker"
      aria-label={intl.string(t.EXPRESSION_PICKER_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>
        <MenuItem
          id={isFavorite ? 'unfavorite' : 'favorite'}
          label={intl.string(isFavorite ? t.UNFAVORITE_STICKER : t.FAVORITE_STICKER)}
          action={() => setFavoriteSticker(sticker, !isFavorite)}
        />

        {copyIdItem}

        {isDeveloper && (
          <MenuItem id="copy-image-link" label={intl.string(t.COPY_STICKER_IMAGE_LINK)} action={copyLink} />
        )}
      </MenuGroup>
    </Menu>
  );
};
