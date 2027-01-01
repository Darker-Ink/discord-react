import { navigate } from 'wouter/use-browser-location';
import { getChannelPath } from '@/shared/lib/routes';

/** Takes the place of the channel in the address. */
export const BOOSTS_PAGE = 'boosts';

/** What's in the address to open one of the perks right away. */
const POWERUP_PARAM = 'powerupId';

/** The page with what a server gets for its boosts. With `skuId` it opens one of them. */
export const openBoosts = (guildId: string, skuId?: string) => {
  navigate(`${getChannelPath(guildId, BOOSTS_PAGE)}${skuId ? `?${POWERUP_PARAM}=${skuId}` : ''}`);
};

/** The perk in the address. It's only there once. */
export const takePowerupFromAddress = () => {
  const skuId = new URLSearchParams(window.location.search).get(POWERUP_PARAM);

  if (skuId) {
    navigate(window.location.pathname, { replace: true });
  }

  return skuId;
};

/** Boosts are only sold on Discord's own page. */
export const openDiscordBoosts = (guildId: string) => {
  window.open(`https://discord.com${getChannelPath(guildId, BOOSTS_PAGE)}`, '_blank', 'noopener');
};
