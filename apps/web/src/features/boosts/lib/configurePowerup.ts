import { BADGE_PACK_SKUS, PowerupSku } from '@discord/core';
import { closeAllModals } from 'discord-mana';
import { openServerSettings } from '@/features/server-settings';
import type { ServerPageKey } from '@/features/server-settings/lib/pageList';

const PAGES: Record<string, ServerPageKey> = {
  [PowerupSku.ServerTag]: 'tag',
  [PowerupSku.RoleStyles]: 'roles',
  [PowerupSku.VanityUrl]: 'boost-perks',
  ...Object.fromEntries(BADGE_PACK_SKUS.map((skuId) => [skuId, 'tag' as const])),
};

/** Opens the page of the server's settings where a perk is set up. */
export const configurePowerup = (guildId: string, skuId: string) => {
  const page = PAGES[skuId];

  if (page) {
    closeAllModals();
    openServerSettings(guildId, page);
  }
};
