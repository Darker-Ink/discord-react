import { intl, t } from '@discord/i18n';
import { ImageIcon, MenuItem } from 'discord-mana';
import { canCopyImage, canSaveImage, copyImage, saveImage } from './images';

/** Only in the desktop app, like the other items for pages. */
export const renderImageItems = (link: string | null) => {
  if (!window.desktop || !link || !URL.canParse(link) || !canSaveImage(link)) {
    return null;
  }

  return (
    <>
      {canCopyImage(link) && (
        <MenuItem
          id="copy-image"
          label={intl.string(t.COPY_IMAGE_MENU_ITEM)}
          leadingAccessory={{ type: 'icon', icon: ImageIcon }}
          action={() => void copyImage(link)}
        />
      )}

      <MenuItem
        id="save-image"
        label={intl.string(t.SAVE_IMAGE_MENU_ITEM)}
        leadingAccessory={{ type: 'icon', icon: ImageIcon }}
        action={() => void saveImage(link)}
      />
    </>
  );
};
