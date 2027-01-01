import type { WishlistItem } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  CheckmarkLargeBoldIcon,
  Clickable,
  HeartIcon,
  IndicatorDot,
  Tooltip,
  useHoverOrFocus,
  type APIProfileUser,
} from 'discord-mana';
import type { ReactNode } from 'react';
import { getItemLabel } from '@/features/wishlist/lib/items';
import { ApplicationIcon } from './ApplicationIcon';
import { ItemPreview } from './previews/ItemPreview';
import styles from './WishlistCard.module.css';

interface WishlistCardProps {
  item: WishlistItem;
  owner: APIProfileUser;

  /** It was added since the user last looked. */
  isNew?: boolean;

  isDragging?: boolean;

  /** Shows a heart that takes it off the list. */
  onRemove?: () => void;

  /** Lies over the card. */
  handle?: ReactNode;
}

export const WishlistCard = ({
  item,
  owner,
  isNew = false,
  isDragging = false,
  onRemove,
  handle,
}: WishlistCardProps) => {
  const { isHoveringOrFocusing, handlers } = useHoverOrFocus();
  const isHighlighted = isHoveringOrFocusing && !isDragging;
  const label = getItemLabel(item);

  return (
    <div
      {...handlers}
      role="group"
      aria-label={isNew ? intl.formatToPlainString(t.USER_PROFILE_WISHLIST_ITEM_NEW_A11Y, { label }) : label}
      className={styles.card}
    >
      <div className={clsx(styles.preview, item.is_owned && !isHighlighted && styles.owned)}>
        <ItemPreview item={item} owner={owner} isHighlighted={isHighlighted} />
      </div>

      <ApplicationIcon item={item} />
      {isNew && <IndicatorDot className={styles.newDot} />}

      {item.is_owned && (
        <div className={clsx(styles.check, isHighlighted && styles.checkHidden)}>
          <CheckmarkLargeBoldIcon
            size="custom"
            width={38}
            height={38}
            color="white"
            aria-label={intl.string(t.WISHLIST_OWNED)}
          />
        </div>
      )}

      {handle}

      {onRemove && (
        <Tooltip text={intl.string(t.WISHLIST_REMOVE_FROM_YOUR_WISHLIST)} ariaHidden>
          <Clickable
            className={clsx(styles.heart, isHighlighted && styles.heartShown)}
            aria-label={intl.formatToPlainString(t.COLLECTIBLES_WISHLIST_ACTION_ACCESSIBILITY_LABEL, {
              productName: item.sku?.name ?? item.sku_name,
            })}
            aria-pressed
            onClick={onRemove}
          >
            <HeartIcon size="refresh_sm" color="currentColor" />
          </Clickable>
        </Tooltip>
      )}
    </div>
  );
};
