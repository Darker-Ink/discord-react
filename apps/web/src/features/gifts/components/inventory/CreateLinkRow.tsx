import type { GiftGroup } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Text } from 'discord-mana';
import { useState } from 'react';
import { client } from '@/shared/lib/client';
import styles from './CreateLinkRow.module.css';

/** For gifts that have no link yet. */
export const CreateLinkRow = ({ group }: { group: GiftGroup }) => {
  const [isPending, setPending] = useState(false);

  const create = async () => {
    setPending(true);

    try {
      await client.gifts.createLink(group, group.style);
    } catch {
      // Discord shows nothing here. The row stays, so it can be tried again.
    } finally {
      setPending(false);
    }
  };

  return (
    <div className={styles.row}>
      <Text variant="body-md/normal">{intl.string(t.GIFT_INVENTORY_GENERATE_HELP)}</Text>

      <Button
        size="sm"
        text={intl.string(t.GIFT_INVENTORY_GENERATE_LINK)}
        loading={isPending}
        onClick={() => void create()}
      />
    </div>
  );
};
