import type { Receipt } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChevronSmallLeftIcon, ChevronSmallRightIcon, IconButton, Text } from 'discord-mana';
import { useState } from 'react';
import styles from './ReceiptList.module.css';
import { ReceiptRow } from './ReceiptRow';

const PAGE_SIZE = 10;

interface ReceiptListProps {
  receipts: Receipt[];

  /** Called before the user is through with what's loaded. */
  onLoadMore: () => void;
}

/** Payments, ten on a page. */
export const ReceiptList = ({ receipts, onLoadMore }: ReceiptListProps) => {
  const [page, setPage] = useState(0);
  const pageCount = Math.ceil(receipts.length / PAGE_SIZE);

  const goTo = (next: number) => {
    setPage(next);

    if (next >= pageCount - 2) {
      onLoadMore();
    }
  };

  return (
    <div className={styles.list}>
      <div className={styles.header}>
        <div className={styles.date}>{intl.string(t.BILLING_PAYMENT_TABLE_HEADER_DATE)}</div>
        <div className={styles.description}>{intl.string(t.BILLING_PAYMENT_TABLE_HEADER_DESCRIPTION)}</div>
        <div>{intl.string(t.BILLING_PAYMENT_TABLE_HEADER_AMOUNT)}</div>
      </div>

      <div key={page} className={styles.receipts}>
        {receipts.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((receipt) => (
          <ReceiptRow key={receipt.id} receipt={receipt} />
        ))}
      </div>

      <div className={styles.pages}>
        <div className={styles.buttons}>
          <IconButton
            variant="icon-only"
            icon={ChevronSmallLeftIcon}
            aria-label={intl.string(t.PAGINATION_PREVIOUS)}
            disabled={page <= 0}
            onClick={() => goTo(page - 1)}
          />

          <Text variant="body-sm/medium">{intl.format(t.PAGINATOR_CURRENT_PAGE, { currentPage: page + 1 })}</Text>

          <IconButton
            variant="icon-only"
            icon={ChevronSmallRightIcon}
            aria-label={intl.string(t.PAGINATION_NEXT)}
            disabled={page >= pageCount - 1}
            onClick={() => goTo(page + 1)}
          />
        </div>
      </div>
    </div>
  );
};
