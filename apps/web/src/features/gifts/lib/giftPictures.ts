import { NitroSkuId } from '@discord/core';
import nitroBasic from '@/features/gifts/assets/nitro-basic-tile.svg';
import nitroClassic from '@/features/gifts/assets/nitro-classic-tile.svg';
import nitro from '@/features/gifts/assets/nitro-tile.svg';

const PICTURES: Record<string, string> = {
  [NitroSkuId.Basic]: nitroBasic,
  [NitroSkuId.Classic]: nitroClassic,
  [NitroSkuId.Nitro]: nitro,
};

/** Only Nitro has a picture of its own. Everything else is an app's. */
export const getNitroPicture = (skuId: string): string | undefined => PICTURES[skuId];
