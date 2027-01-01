import { DiscordURL, PaymentGateway, PaymentStatus, type InvoiceLinks, type Receipt } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Anchor, InlineNotice, Text } from 'discord-mana';
import { useState } from 'react';
import { openDiscord } from '@/features/billing/lib/openDiscord';
import { client } from '@/shared/lib/client';
import styles from './InvoiceDownload.module.css';

const APPLE: (number | null | undefined)[] = [
  PaymentGateway.Apple,
  PaymentGateway.ApplePartner,
  PaymentGateway.AppleAdvancedCommerce,
];

/** The invoice of a payment, where there is one. */
export const InvoiceDownload = ({ receipt }: { receipt: Receipt }) => {
  const [error, setError] = useState<string>();
  const payment = receipt.payments.find(({ id }) => id === receipt.id);
  const isCompleted = payment?.status === PaymentStatus.Completed;
  const isFromApple = APPLE.includes(payment?.payment_gateway);

  if (isFromApple || payment?.payment_gateway === PaymentGateway.Google) {
    return (
      isCompleted && (
        <Text variant="body-sm/normal" color="text-subtle" className={styles.invoice}>
          {intl.string(
            isFromApple ? t.BILLING_DOWNLOAD_INVOICE_UNAVAILABLE_APPLE : t.BILLING_DOWNLOAD_INVOICE_UNAVAILABLE_GOOGLE,
          )}
        </Text>
      )
    );
  }

  const open = async (getLink: (links: InvoiceLinks) => string | undefined) => {
    try {
      const link = getLink(await client.billing.getInvoiceLinks(receipt.id));

      if (link?.startsWith('https://')) {
        openDiscord(link);
      }

      setError(undefined);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : undefined);
    }
  };

  if (receipt.has_invoice_url) {
    return (
      <div className={styles.invoice}>
        <Anchor onClick={() => void open((links) => links.invoiceLink)}>
          {intl.string(t.BILLING_DOWNLOAD_INVOICE_VAT)}
        </Anchor>

        {receipt.has_refund_invoice_urls && (
          <Anchor className={styles.refund} onClick={() => void open((links) => links.refundInvoiceLinks[0])}>
            {intl.string(t.BILLING_DOWNLOAD_REFUND_INVOICE)}
          </Anchor>
        )}

        {error && <InlineNotice type="critical" message={error} role="alert" />}
      </div>
    );
  }

  return (
    isCompleted &&
    payment.payment_source && (
      <div className={styles.invoice}>
        <Anchor onClick={() => openDiscord(DiscordURL.Billing)}>{intl.string(t.BILLING_DOWNLOAD_INVOICE)}</Anchor>
      </div>
    )
  );
};
