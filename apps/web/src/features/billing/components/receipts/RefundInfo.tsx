import { RefundPolicy, type Receipt } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CheckmarkLargeIcon, XSmallIcon } from 'discord-mana';
import { getBillingSupportURL, getRefundText } from '@/features/billing/lib/receiptText';
import { ExternalLink } from '@/shared/components/ExternalLink';
import styles from './RefundInfo.module.css';

interface RefundInfoProps {
  refund: NonNullable<Receipt['refund']>;
}

/** Whether the money can be asked back. */
export const RefundInfo = ({ refund }: RefundInfoProps) => {
  const Icon = refund.eligible ? CheckmarkLargeIcon : XSmallIcon;

  return (
    <div>
      {getRefundText(refund)}

      {refund.policy !== RefundPolicy.GameItem && (
        <div className={styles.actions}>
          <div>
            {refund.window && (
              <>
                <h3 className={styles.title}>{intl.string(t.BILLING_REFUND_PURCHASE_DATE_SUBHEADER)}</h3>

                <div className={styles.date}>
                  <Icon size="custom" width={16} height={16} color="currentColor" />

                  {intl.formatToPlainString(t.BILLING_REFUND_PURCHASE_DATE, {
                    daysSincePurchase: refund.window.days_since_purchase,
                  })}
                </div>
              </>
            )}
          </div>

          <ExternalLink href={getBillingSupportURL()}>{intl.string(t.BILLING_REFUND_REPORT_A_PROBLEM)}</ExternalLink>
        </div>
      )}
    </div>
  );
};
