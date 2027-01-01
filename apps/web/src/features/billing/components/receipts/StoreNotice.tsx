import { isBoughtFromApple, type Subscription } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { getStoreLinks } from '@/features/billing/lib/storeLinks';
import styles from './StoreNotice.module.css';

/** What was bought in the app store of a phone isn't in the list. */
export const StoreNotice = ({ subscription }: { subscription: Subscription }) => {
  const paymentGatewayName = isBoughtFromApple(subscription) ? 'Apple' : 'Google';

  return (
    <div className={styles.notice}>
      <div className={styles.title}>{intl.format(t.BILLING_EXTERNAL_HEADER, { paymentGatewayName })}</div>

      <div className={styles.text}>
        {intl.format(t.BILLING_EXTERNAL_DESCRIPTION, {
          paymentGatewayName,
          billingHistoryLink: getStoreLinks(subscription).history,
        })}
      </div>
    </div>
  );
};
