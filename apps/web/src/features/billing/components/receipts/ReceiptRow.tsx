import { SubscriptionType, type Receipt } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { ChevronSmallDownIcon, ChevronSmallUpIcon, Clickable, formatDate, GiftIcon, Text, Tooltip } from 'discord-mana';
import { useState } from 'react';
import { Price } from '@/features/billing/components/Price';
import { getReceiptTag, getReceiptText } from '@/features/billing/lib/receiptText';
import { ReceiptDetails } from './ReceiptDetails';
import { ReceiptIcon } from './ReceiptIcon';
import styles from './ReceiptRow.module.css';

/** One thing that the user paid for. A click shows more about it. */
export const ReceiptRow = ({ receipt }: { receipt: Receipt }) => {
  const [isOpen, setOpen] = useState(false);

  const tag = getReceiptTag(receipt);
  const isGift = receipt.is_gift || receipt.subscription?.type === SubscriptionType.Gift;
  const Chevron = isOpen ? ChevronSmallUpIcon : ChevronSmallDownIcon;

  return (
    <div className={clsx(styles.receipt, isOpen && styles.open)}>
      <Clickable className={styles.summary} aria-expanded={isOpen} onClick={() => setOpen(!isOpen)}>
        <Text variant="body-sm/normal" color="text-strong" className={styles.date}>
          {formatDate(new Date(receipt.created_at), 'MM/DD/YYYY')}
        </Text>

        <div className={styles.description}>
          <ReceiptIcon receipt={receipt} />
          <div>{getReceiptText(receipt)}</div>

          {isGift && (
            <Tooltip text={intl.string(t.BILLING_GIFT_PURCHASE_TOOLTIP)}>
              <span className={styles.gift}>
                <GiftIcon size="custom" width={16} height={16} color="currentColor" />
              </span>
            </Tooltip>
          )}
        </div>

        <div className={styles.amount}>
          {tag && <span className={clsx(styles.tag, styles[tag.color])}>{intl.string(tag.text)}</span>}

          <span className={styles.price}>
            <Price amount={receipt.net} currency={receipt.currency} />
          </span>
        </div>

        <Chevron size="md" color="currentColor" className={styles.chevron} />
      </Clickable>

      {isOpen && <ReceiptDetails receipt={receipt} />}
    </div>
  );
};
