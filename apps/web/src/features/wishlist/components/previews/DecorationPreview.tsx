import type { WishlistCollectible } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AnimatedAvatar, AvatarSizes, getAvatarSize, useProfileAssets, type APIProfileUser } from 'discord-mana';
import lightGrayAvatar from '@/features/wishlist/assets/avatar-light-gray.png';

/** Decorations are bigger than the avatar under them. */
const DECORATION_SCALE = 1.2;

interface DecorationPreviewProps {
  decoration: WishlistCollectible;
  owner: APIProfileUser;
  isHighlighted: boolean;
  size?: typeof AvatarSizes.SIZE_72 | typeof AvatarSizes.SIZE_80;

  /** What's under it until it's highlighted. */
  placeholder?: string;

  className?: string;
}

/** A decoration around a gray avatar, or around the owner's own while it's highlighted. */
export const DecorationPreview = ({
  decoration: { asset = '', label, sku_id: skuId },
  owner,
  isHighlighted,
  size = AvatarSizes.SIZE_80,
  placeholder = lightGrayAvatar,
  className,
}: DecorationPreviewProps) => {
  const assets = useProfileAssets();
  const pixels = getAvatarSize(size);

  return (
    <AnimatedAvatar
      className={className}
      size={size}
      src={isHighlighted ? assets.profileAvatarURL({ user: owner, canAnimate: true, size: pixels }) : placeholder}
      avatarDecoration={assets.avatarDecorationURL({
        decoration: { asset, sku_id: skuId },
        canAnimate: isHighlighted,
        size: pixels * DECORATION_SCALE,
      })}
      aria-label={intl.formatToPlainString(t.COLLECTIBLES_AVATAR_DECORATION_PREVIEW_A11Y, { a11y_text: label ?? '' })}
    />
  );
};
