import { groupGiftables, type Giftable } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading, Spinner } from 'discord-mana';
import { useEffect } from 'react';
import { openSettings } from '@/features/settings';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { GiftCard } from './GiftCard';
import styles from './GiftInventory.module.css';

const NONE: Giftable[] = [];

/** What the user bought to give away. */
export const GiftInventory = () => {
  const { value = NONE, isLoading, error } = useClientStore('gifts', (state) => state.giftables);

  useEffect(() => void client.gifts.loadGiftables({ force: true }), []);

  if (value === NONE && (isLoading || !error)) {
    return <Spinner className={styles.loading} />;
  }

  const groups = groupGiftables(value);

  if (groups.length === 0) {
    return (
      <div className={styles.empty}>
        <Heading variant="heading-xl/medium" className={styles.emptyTitle}>
          {intl.string(t.GIFT_INVENTORY_NO_GIFTS)}
        </Heading>

        <p className={styles.emptyText}>
          {intl.format(t.GIFT_INVENTORY_NO_GIFTS_SUBTEXT, { onClick: () => openSettings('nitro_panel') })}
        </p>
      </div>
    );
  }

  return (
    <div className={styles.gifts}>
      {groups.map((group) => (
        <GiftCard key={group.key} group={group} />
      ))}
    </div>
  );
};
