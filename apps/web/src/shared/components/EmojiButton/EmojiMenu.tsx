import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem, type EmojiPickerSelectedEmoji } from 'discord-mana';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { getEmojiURL } from '@/shared/lib/cdn';
import { toggleFavoriteEmoji } from '@/shared/lib/emojiUsage';

interface EmojiMenuProps {
  emoji: EmojiPickerSelectedEmoji;
  isFavorite: boolean;
  onClose: () => void;
}

const copy = (text: string) => void navigator.clipboard.writeText(text);

/** What a right click on an emoji in the picker opens. */
export const EmojiMenu = ({ emoji, isFavorite, onClose }: EmojiMenuProps) => {
  const isDeveloper = useDeveloperMode();
  const copyIdItem = useCopyIdItem(intl.string(t.COPY_ID_EMOJI), emoji.id ?? '');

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
          label={intl.string(isFavorite ? t.UNFAVORITE_EMOJI : t.FAVORITE_EMOJI)}
          action={() => toggleFavoriteEmoji(emoji, !isFavorite)}
        />

        {emoji.id
          ? copyIdItem
          : isDeveloper && <MenuItem id="copy" label={intl.string(t.COPY_EMOJI)} action={() => copy(emoji.name)} />}

        {emoji.id && isDeveloper && (
          <MenuItem
            id="copy-image-link"
            label={intl.string(t.COPY_EMOJI_IMAGE_LINK)}
            action={() => copy(getEmojiURL(emoji))}
          />
        )}
      </MenuGroup>
    </Menu>
  );
};
