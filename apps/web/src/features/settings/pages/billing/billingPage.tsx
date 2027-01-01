import { DiscordURL } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CreditCardIcon } from 'discord-mana';
import { createBillingHeader, PaymentSources, StoreCountryInfo, TransactionHistory } from '@/features/billing';
import { useStreamerModeNotice } from '@/features/settings/hooks/useStreamerModeNotice';
import { category, custom, page } from '@/features/settings/lib/nodes/define';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { COUNTRY_NAMES } from '@/shared/lib/countryNames';

const useStoreCountry = () => {
  const country = useClientStore('currentUser', ({ user }) => user?.store_country?.country);
  const name = country ? COUNTRY_NAMES[country] : undefined;

  return name && intl.string(name);
};

const paymentSources = category({
  key: 'billing_payment_methods_category',
  title: t.BILLING_PAYMENT_SOURCES,

  useDescription: () => {
    const country = useStoreCountry();

    return country ? intl.format(t.BILLING_STORE_COUNTRY_SUBTITLE, { country }) : intl.string(t.BILLING_SECURE_TOOLTIP);
  },

  useDescriptionInfo: () => useStoreCountry() && <StoreCountryInfo />,

  items: [
    custom({
      key: 'billing_payment_methods',
      getSearchTerms: () => [intl.string(t.BILLING_PAYMENT_SOURCES), intl.string(t.BILLING_STORE_COUNTRY)],
      Component: PaymentSources,
    }),
  ],
});

const history = category({
  key: 'billing_transaction_history_category',
  title: t.BILLING_PAYMENT_HISTORY,

  items: [
    custom({
      key: 'billing_transaction_history',
      getSearchTerms: () => [intl.string(t.BILLING_PAYMENT_HISTORY)],
      Component: TransactionHistory,
    }),
  ],
});

export const billingPage = page({
  key: 'billing_panel',
  title: t.BILLING,
  icon: CreditCardIcon,
  header: createBillingHeader(DiscordURL.Billing),
  useReplacement: useStreamerModeNotice,
  items: [paymentSources, history],
});
