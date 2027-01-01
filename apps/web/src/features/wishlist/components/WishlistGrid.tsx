import type { WishlistItem } from '@discord/core';
import type { APIProfileUser } from 'discord-mana';
import { WishlistCard } from './WishlistCard';
import styles from './WishlistGrid.module.css';

interface WishlistGridProps {
  items: WishlistItem[];
  owner: APIProfileUser;
  newItems: WishlistItem[];
}

/** Someone else's wishlist. */
export const WishlistGrid = ({ items, owner, newItems }: WishlistGridProps) => (
  <div className={styles.grid}>
    {items.map((item) => (
      <WishlistCard key={item.sku_id} item={item} owner={owner} isNew={newItems.includes(item)} />
    ))}
  </div>
);
