import { GameItemStatus, type Receipt } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { openSettings } from '@/features/settings/lib/openSettings';
import { getDisplayName } from '@/shared/lib/names';
import styles from './GameItemInfo.module.css';

const isGift = (status: number | undefined) => status === GameItemStatus.Claimed || status === GameItemStatus.Unclaimed;

const getText = ({ game_item: item, sku }: Receipt) => {
  const recipient = item?.gift_recipient;
  const username = recipient ? getDisplayName(recipient) : '';
  const applicationName = sku?.application?.name ?? '';

  if (item?.status === GameItemStatus.Refunded) {
    return recipient
      ? intl.format(t.BILLING_GIFT_UNCLAIMED_UNFULFILLED_DESCRIPTION, { username })
      : intl.format(t.BILLING_REFUND_DESCRIPTION, { applicationName });
  }

  if (isGift(item?.status)) {
    return recipient
      ? intl.format(t.BILLING_GIFT_CLAIMED_DESCRIPTION, { username })
      : intl.string(t.BILLING_GIFT_UNCLAIMED_DESCRIPTION);
  }

  return intl.format(t.BILLING_PURCHASE_UNCLAIMED_DESCRIPTION, { applicationName, skuName: sku?.name ?? '' });
};

/** Whether something for a game arrived there. */
export const GameItemInfo = ({ receipt }: { receipt: Receipt }) => {
  const { status, gift_recipient: recipient } = receipt.game_item ?? {};

  return (
    <div>
      {getText(receipt)}

      {isGift(status) && !recipient && (
        <Button
          className={styles.button}
          text={intl.string(t.GIFT_INVENTORY)}
          onClick={() => openSettings('gift_panel')}
        />
      )}

      {!isGift(status) && status !== GameItemStatus.Refunded && (
        <Button
          className={styles.button}
          text={intl.string(t.BILLING_CONNECT_YOUR_ACCOUNT)}
          onClick={() => openSettings('connected_apps_panel')}
        />
      )}
    </div>
  );
};
