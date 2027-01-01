import { DiscordURL } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BoostGemIcon } from 'discord-mana';
import { createBillingHeader } from '@/features/billing';
import { OwnBoosts } from '@/features/boosts/components/own/OwnBoosts';
import { category, custom, page } from '@/features/settings/lib/nodes/define';

const ownBoosts = custom({
  key: 'premium_guild_subscriptions_setting',

  getSearchTerms: () => [
    intl.string(t.PREMIUM_GUILD_SUBSCRIPTION_TITLE),
    intl.string(t.PREMIUM_GUILD_SUBSCRIPTION_TITLE_PLURAL),
  ],

  Component: OwnBoosts,
});

export const serverBoostPage = page({
  key: 'premium_guild_subscriptions_panel',
  title: t.PREMIUM_GUILD_SUBSCRIPTION_TITLE,
  icon: BoostGemIcon,
  header: createBillingHeader(DiscordURL.Boosts),
  items: [category({ key: 'premium_guild_subscriptions_category', items: [ownBoosts] })],
});
