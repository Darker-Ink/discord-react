import { BillingNotice } from '@/features/billing/components/BillingNotice';
import styles from './billingHeader.module.css';

/** For the `header` of a page about payments. */
export const createBillingHeader = (url: string) => ({
  Component: () => (
    <div className={styles.header} data-billing-notice>
      <BillingNotice url={url} />
    </div>
  ),
});
