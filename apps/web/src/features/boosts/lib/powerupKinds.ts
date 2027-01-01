import { BADGE_PACK_SKUS, PowerupSku, type Powerup } from '@discord/core';

const CONFIGURABLE = new Set<string>([
  PowerupSku.ServerTag,
  PowerupSku.RoleStyles,
  PowerupSku.VanityUrl,
  ...BADGE_PACK_SKUS,
]);

/** There's something in the server's settings for it. */
export const isConfigurable = ({ skuId }: Powerup) => CONFIGURABLE.has(skuId);

export const isBadgePack = ({ skuId }: Powerup) => BADGE_PACK_SKUS.includes(skuId);

const BETA = new Set<string>([PowerupSku.LargeUploads, PowerupSku.ServerTheme]);

export const isBeta = ({ skuId }: Powerup) => BETA.has(skuId);
