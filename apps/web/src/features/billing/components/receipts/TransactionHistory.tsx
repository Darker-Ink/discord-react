import { isBoughtInStore } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Spinner, Text } from 'discord-mana';
import { useNitroSubscriptions } from '@/features/billing/hooks/useNitroSubscriptions';
import { useReceipts } from '@/features/billing/hooks/useReceipts';
import { ReceiptList } from './ReceiptList';
import { StoreNotice } from './StoreNotice';

/** What the user paid for. */
export const TransactionHistory = () => {
  const { receipts, isLoaded, hasFailed, loadMore } = useReceipts();
  const storeSubscription = useNitroSubscriptions().find(isBoughtInStore);

  if (!isLoaded) {
    return <Spinner />;
  }

  return (
    <div>
      {storeSubscription && <StoreNotice subscription={storeSubscription} />}
      {receipts.length > 0 && <ReceiptList receipts={receipts} onLoadMore={() => void loadMore()} />}

      {receipts.length === 0 && (hasFailed || !storeSubscription) && (
        <Text variant="body-sm/normal" color="text-subtle">
          {intl.string(hasFailed ? t.NETWORK_ERROR_CONNECTION : t.BILLING_PAYMENT_HISTORY_EMPTY)}
        </Text>
      )}
    </div>
  );
};
