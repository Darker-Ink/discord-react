import { DiscordURL } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { NitroWheelIcon } from 'discord-mana';
import { createBillingHeader } from '@/features/billing';
import { NitroPage } from '@/features/nitro';
import { useStreamerModeNotice } from '@/features/settings/hooks/useStreamerModeNotice';
import { category, custom, page } from '@/features/settings/lib/nodes/define';

export const nitroPage = page({
  key: 'nitro_panel',
  title: t.PREMIUM,
  icon: NitroWheelIcon,
  header: createBillingHeader(DiscordURL.Nitro),
  useReplacement: useStreamerModeNotice,

  items: [
    category({
      key: 'nitro_category',
      items: [custom({ key: 'nitro_setting', getSearchTerms: () => [intl.string(t.PREMIUM)], Component: NitroPage })],
    }),
  ],
});
