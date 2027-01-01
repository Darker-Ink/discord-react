import { GameItemStatus, type Receipt } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { InlineNotice } from 'discord-mana';
import type { ReactNode } from 'react';
import { Price } from '@/features/billing/components/Price';
import { openDiscord } from '@/features/billing/lib/openDiscord';
import { getBillingSupportURL } from '@/features/billing/lib/receiptText';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { GameItemInfo } from './GameItemInfo';
import { InvoiceDownload } from './InvoiceDownload';
import { PaymentId } from './PaymentId';
import { PaymentLabel } from './PaymentLabel';
import styles from './ReceiptDetails.module.css';
import { RefundInfo } from './RefundInfo';

interface RowProps {
  label: string;
  children: ReactNode;
}

const Row = ({ label, children }: RowProps) => (
  <li className={styles.row}>
    <div>{label}</div>
    <div>{children}</div>
  </li>
);

interface SectionProps {
  title: PlainMessage;
  children: ReactNode;
}

const Section = ({ title, children }: SectionProps) => (
  <section className={styles.section}>
    <h2 className={styles.title}>{intl.string(title)}</h2>
    {children}
  </section>
);

/** Everything about a payment. */
export const ReceiptDetails = ({ receipt }: { receipt: Receipt }) => {
  const { id, currency, payments, refund, guild_product: product, game_item: gameItem } = receipt;
  const guildName = useClientStore('guilds', ({ guilds }) => guilds[product?.guild_id ?? '']?.name);

  return (
    <div className={styles.details}>
      <Section title={t.BILLING_PURCHASE_DETAILS_HEADER}>
        <div className={styles.breakdown}>
          {payments.map((payment) => (
            <PaymentLabel key={payment.id} payment={payment} hasAmount={payments.length > 1} />
          ))}

          <ul className={styles.rows}>
            {typeof receipt.subtotal === 'number' && (
              <>
                <Row label={receipt.description}>
                  <Price amount={receipt.subtotal} currency={currency} />
                </Row>

                <Row label={intl.string(t.BILLING_PAYMENT_BREAKDOWN_TAXES)}>
                  <Price amount={receipt.tax} currency={currency} />
                </Row>
              </>
            )}

            <Row label={intl.string(t.BILLING_PAYMENT_BREAKDOWN_TOTAL)}>
              <Price amount={receipt.total} currency={currency} />
            </Row>

            {receipt.amount_refunded > 0 && (
              <>
                <Row label={intl.string(t.BILLING_PAYMENT_BREAKDOWN_REFUNDED)}>
                  <Price amount={-receipt.amount_refunded} currency={currency} />
                </Row>

                <Row label={intl.string(t.BILLING_PAYMENT_BREAKDOWN_NET)}>
                  <Price amount={receipt.net} currency={currency} />
                </Row>
              </>
            )}

            <Row label={intl.string(t.BILLING_PAYMENT_ID)}>
              <PaymentId id={id} />
            </Row>

            {guildName && <Row label={intl.string(t.GUILD_PRODUCT_BILLING_SERVER_NAME)}>{guildName}</Row>}
          </ul>
        </div>

        {product?.delisted && (
          <div className={styles.delisted}>
            <InlineNotice
              type="warning"
              role="none"
              message={intl.string(t.GUILD_PRODUCT_BILLING_PRODUCT_UNAVAILABLE)}
              action={{
                text: intl.string(t.GUILD_PRODUCT_BILLING_CONTACT_SUPPORT),
                onClick: () => openDiscord(getBillingSupportURL()),
              }}
            />
          </div>
        )}

        <InvoiceDownload receipt={receipt} />
      </Section>

      {gameItem && gameItem.status !== GameItemStatus.Redeemed && (
        <Section title={t.BILLING_ADDITIONAL_INFORMATION_TITLE}>
          <GameItemInfo receipt={receipt} />
        </Section>
      )}

      {refund && (
        <Section title={t.BILLING_REFUND_HEADER}>
          <RefundInfo refund={refund} />
        </Section>
      )}
    </div>
  );
};
