import { DiscordURL } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GiftIcon } from 'discord-mana';
import { createBillingHeader } from '@/features/billing';
import { GiftInventory, RedeemCode } from '@/features/gifts';
import { category, custom, page } from '@/features/settings/lib/nodes/define';

export const giftsPage = page({
  key: 'gift_panel',
  title: t.GIFT_INVENTORY,
  icon: GiftIcon,
  header: createBillingHeader(DiscordURL.GiftInventory),

  items: [
    category({
      key: 'redeem_gift_category',
      title: t.GIFT_INVENTORY_REDEEM_CODES,

      items: [
        custom({
          key: 'redeem_code_input',
          getSearchTerms: () => [intl.string(t.GIFT_INVENTORY), intl.string(t.GIFT_INVENTORY_REDEEM_CODES)],
          Component: RedeemCode,
        }),
      ],
    }),

    category({
      key: 'purchased_gifts_category',
      title: t.GIFT_INVENTORY_PURCHASED_GIFTS,

      items: [
        custom({
          key: 'purchased_gifts_content',
          getSearchTerms: () => [intl.string(t.GIFT_INVENTORY_PURCHASED_GIFTS)],
          Component: GiftInventory,
        }),
      ],
    }),
  ],
});
