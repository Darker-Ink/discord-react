import { DiscordURL } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { SubscriptionIcon } from 'discord-mana';
import { createBillingHeader, Subscriptions } from '@/features/billing';
import { useStreamerModeNotice } from '@/features/settings/hooks/useStreamerModeNotice';
import { category, custom, page } from '@/features/settings/lib/nodes/define';

const getSearchTerms = () => [intl.string(t.SUBSCRIPTIONS_TITLE), intl.string(t.BILLING_SUBSCRIPTION_CREDIT)];

export const subscriptionsPage = page({
  key: 'subscriptions_panel',
  title: t.SUBSCRIPTIONS_TITLE,
  icon: SubscriptionIcon,
  header: createBillingHeader(DiscordURL.Subscriptions),
  useReplacement: useStreamerModeNotice,

  items: [
    category({
      key: 'subscriptions_category',
      getSearchTerms,
      items: [custom({ key: 'subscriptions_settings', getSearchTerms, Component: Subscriptions })],
    }),
  ],
});
