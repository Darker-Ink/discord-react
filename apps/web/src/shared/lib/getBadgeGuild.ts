import type { Guild } from '@discord/core';

/** What a server's badge needs to know about it. */
export const getBadgeGuild = (guild: Guild) => ({
  id: guild.id,
  features: guild.features,
  premiumTier: guild.premium_tier,
  premiumSubscriberCount: guild.premium_subscription_count ?? 0,
});
