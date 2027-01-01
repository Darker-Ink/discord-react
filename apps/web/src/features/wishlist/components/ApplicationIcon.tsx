import type { WishlistItem } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Tooltip } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { getImageURL } from '@/shared/lib/cdn';
import styles from './ApplicationIcon.module.css';

/** The game that something is from. */
export const ApplicationIcon = ({ item: { sku } }: { item: WishlistItem }) => {
  const application = useClientStore('wishlists', ({ wishlists }) => {
    return Object.values(wishlists)
      .flatMap(({ value }) => value?.applications ?? [])
      .find(({ id }) => id === sku?.application_id);
  });

  return application?.icon ? (
    <Tooltip text={intl.string(t.WISHLIST_IN_GAME_ITEM)} delay={350}>
      <div className={styles.icon}>
        <img src={getImageURL(`app-icons/${application.id}`, application.icon, { size: 32 })} alt={application.name} />
      </div>
    </Tooltip>
  ) : null;
};
