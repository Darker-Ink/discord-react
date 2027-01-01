import { CollectibleType, type WishlistItem } from '@discord/core';
import clsx from 'clsx';
import {
  AccessibilityPreferencesContext,
  AvatarSizes,
  isThemeDark,
  useThemeContext,
  type APINameplateData,
  type APIProfileUser,
  type ProfileEffectConfig,
} from 'discord-mana';
import { useContext } from 'react';
import darkAvatar from '@/features/wishlist/assets/avatar-dark.png';
import grayAvatar from '@/features/wishlist/assets/avatar-gray.png';
import { findCollectible, getCollectibles } from '@/features/wishlist/lib/items';
import { DecorationPreview } from './DecorationPreview';
import { EffectPreview } from './EffectPreview';
import { NameplatePreview } from './NameplatePreview';
import styles from './BundlePreview.module.css';

interface BundlePreviewProps {
  item: WishlistItem;
  owner: APIProfileUser;
  isHighlighted: boolean;
}

/** Everything in a bundle at once, or the picture that Discord made of it. */
export const BundlePreview = ({ item, owner, isHighlighted }: BundlePreviewProps) => {
  const isDark = isThemeDark(useThemeContext().theme);
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);
  const pictures = item.sku?.preview_asset_paths;

  if (pictures?.fg_static) {
    const isMoving = isHighlighted && !reducedMotion.enabled;

    return (
      <img
        className={clsx(styles.picture, isHighlighted && styles.highlighted)}
        src={(isMoving && pictures.fg_animated) || pictures.fg_static}
        alt=""
        draggable={false}
      />
    );
  }

  const collectibles = getCollectibles(item);
  const effect = findCollectible<ProfileEffectConfig>(collectibles, CollectibleType.ProfileEffect);
  const decoration = findCollectible(collectibles, CollectibleType.AvatarDecoration);
  const nameplate = findCollectible<APINameplateData>(collectibles, CollectibleType.Nameplate);
  const hasAll = Boolean(effect && decoration && nameplate);

  return (
    <div className={clsx(styles.bundle, hasAll && styles.hasAll)}>
      {effect && (
        <div className={styles.effect}>
          <EffectPreview effect={effect} isHighlighted={isHighlighted} />
        </div>
      )}

      {hasAll && nameplate && (
        <div className={styles.nameplate}>
          <NameplatePreview nameplate={nameplate} owner={owner} isHighlighted={isHighlighted} />
        </div>
      )}

      {decoration && (
        <div className={styles.decoration}>
          <DecorationPreview
            decoration={decoration}
            owner={owner}
            isHighlighted={isHighlighted}
            size={hasAll ? AvatarSizes.SIZE_72 : AvatarSizes.SIZE_80}
            placeholder={isDark ? darkAvatar : grayAvatar}
          />
        </div>
      )}
    </div>
  );
};
