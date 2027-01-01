import type { WishlistItem } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AccessibilityAnnouncer, type APIProfileUser } from 'discord-mana';
import { SortableHandle, SortableItem, useSortable } from '@/shared/components/Sortable';
import { client } from '@/shared/lib/client';
import { WishlistCard } from './WishlistCard';
import styles from './WishlistGrid.module.css';

interface OwnWishlistGridProps {
  items: WishlistItem[];
  owner: APIProfileUser;
  onError: () => void;
}

/** The user's own wishlist, which they can put in another order and take things off. */
export const OwnWishlistGrid = ({ items, owner, onError }: OwnWishlistGridProps) => {
  const sortable = useSortable({
    count: items.length,
    onMove: (from, to) => void client.wishlists.move(from, to).catch(onError),
  });

  const remove = async (skuId: string) => {
    try {
      await client.wishlists.remove(skuId);
      AccessibilityAnnouncer.announce(intl.string(t.COLLECTIBLES_WISHLIST_REMOVED_FROM_YOUR_WISHLIST));
    } catch {
      onError();
    }
  };

  return (
    <div className={styles.grid} {...sortable.listProps}>
      {items.map((item, index) => {
        const label = intl.formatToPlainString(t.WISHLIST_ITEM_DROP_TARGET_A11Y_LABEL, { positionNumber: index + 1 });

        return (
          <SortableItem
            key={item.sku_id}
            sortable={sortable}
            index={index}
            className={styles.sortable}
            aria-label={label}
          >
            <WishlistCard
              item={item}
              owner={owner}
              isDragging={sortable.isDragging}
              onRemove={() => void remove(item.sku_id)}
              handle={<SortableHandle sortable={sortable} index={index} className={styles.handle} label={label} />}
            />
          </SortableItem>
        );
      })}
    </div>
  );
};
