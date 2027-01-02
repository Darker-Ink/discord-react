import type { Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  BrowserIcon,
  CircleInformationIcon,
  getUnicodeEmojiByName,
  getUnicodeEmojiBySurrogates,
  IdIcon,
  LinkExternalSmallIcon,
  LinkIcon,
  MenuItem,
  StarIcon,
  StarOutlineIcon,
} from 'discord-mana';
import { setFavoriteSticker } from '@/features/stickers';
import type { ExpressionTarget, MenuTarget } from '@/features/messages/lib/getMenuTarget';
import { copy } from '@/features/messages/lib/messageActions';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { useFavoriteKeys } from '@/shared/hooks/useFavoriteKeys';
import { toggleFavoriteEmoji } from '@/shared/lib/emojiUsage';
import { openLink } from '@/features/message-modals/lib/links';

/** The emoji that was clicked. Undefined for custom ones of servers that the user isn't in. */
const useEmoji = (expression: ExpressionTarget | null) => {
  const { type, id, name } = expression ?? {};
  const custom = useClientStore('expressions', ({ emojis }) => (type === 'emoji' && id ? emojis[id] : undefined));

  if (type !== 'emoji' || id) {
    return custom && { id: custom.id, name: custom.name };
  }

  const shortName = name?.replace(/^:|:$/g, '') ?? '';
  const emoji = getUnicodeEmojiByName(shortName) ?? getUnicodeEmojiBySurrogates(shortName);

  return emoji && { id: null, name: emoji.surrogates };
};

const useSticker = (expression: ExpressionTarget | null) => {
  const id = expression?.type === 'sticker' ? (expression.id ?? '') : '';
  const ofGuild = useClientStore('expressions', ({ stickers }) => stickers[id]);
  const other = useClientStore('stickerPacks', ({ stickers }) => stickers[id]);

  return ofGuild?.available === false ? undefined : (ofGuild ?? other);
};

const useFavoriteItem = (expression: ExpressionTarget | null) => {
  const emoji = useEmoji(expression);
  const sticker = useSticker(expression);
  const favoriteEmojis = useFavoriteKeys('emoji');
  const favoriteStickers = useFavoriteKeys('sticker');

  const renderItem = (isFavorite: boolean, label: string, action: () => void) => (
    <MenuItem
      id={isFavorite ? 'unfavorite' : 'favorite'}
      label={label}
      icon={isFavorite ? StarOutlineIcon : StarIcon}
      action={action}
    />
  );

  if (sticker) {
    const isFavorite = favoriteStickers.includes(sticker.id);
    const label = intl.string(isFavorite ? t.UNFAVORITE_STICKER : t.FAVORITE_STICKER);

    return renderItem(isFavorite, label, () => setFavoriteSticker(sticker, !isFavorite));
  }

  if (emoji) {
    const isFavorite = favoriteEmojis.includes(
      emoji.id ?? getUnicodeEmojiBySurrogates(emoji.name ?? '')?.names[0] ?? '',
    );

    const label = intl.string(isFavorite ? t.UNFAVORITE_EMOJI : t.FAVORITE_EMOJI);

    return renderItem(isFavorite, label, () => toggleFavoriteEmoji(emoji, !isFavorite));
  }

  return null;
};

/** What the menu has for the emoji or the sticker that was clicked. Menus read their children, so these aren't components. */
export const useExpressionItems = (message: Message, target?: MenuTarget) => {
  const { expression = null, image = null } = target ?? {};
  const isDeveloper = useDeveloperMode();
  const favoriteItem = useFavoriteItem(expression);

  if (!isDeveloper || !expression?.id) {
    return { favoriteItem, detailsItem: null };
  }

  const isSticker = expression.type === 'sticker';
  const { id } = expression;

  const detailsItem = (
    <MenuItem id="message-details" label={intl.string(t.MESSAGE_DETAILS)} icon={CircleInformationIcon}>
      <MenuItem
        id="copy-message-id"
        label={intl.string(t.COPY_ID_MESSAGE)}
        icon={IdIcon}
        action={() => copy(message.id)}
      />

      <MenuItem
        id="copy-item-id"
        label={intl.string(isSticker ? t.COPY_ID_STICKER : t.COPY_ID_EMOJI)}
        icon={IdIcon}
        action={() => copy(id)}
      />

      {image && (
        <MenuItem
          id="copy-image-link"
          label={intl.string(isSticker ? t.COPY_STICKER_IMAGE_LINK : t.COPY_EMOJI_IMAGE_LINK)}
          icon={LinkIcon}
          action={() => copy(image)}
        />
      )}

      {image && (
        <MenuItem
          id="open-image-link"
          label={intl.string(isSticker ? t.OPEN_STICKER_IMAGE_LINK : t.OPEN_EMOJI_IMAGE_LINK)}
          leadingAccessory={{ type: 'icon', icon: BrowserIcon }}
          trailingIndicator={{ type: 'icon', icon: LinkExternalSmallIcon }}
          action={() => openLink(image)}
        />
      )}
    </MenuItem>
  );

  return { favoriteItem, detailsItem };
};
