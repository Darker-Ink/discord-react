import { intl, t, type PlainMessage } from '@discord/i18n';
import blurple from '@/features/app-icons/assets/blurple.webp';
import brandDark from '@/features/app-icons/assets/brand-dark.webp';
import inkcord from '@/features/app-icons/assets/inkcord.webp';
import manga from '@/features/app-icons/assets/manga.webp';
import matteDark from '@/features/app-icons/assets/matte-dark.webp';
import matteLight from '@/features/app-icons/assets/matte-light.webp';
import pastel from '@/features/app-icons/assets/pastel.webp';
import pirate from '@/features/app-icons/assets/pirate.webp';
import camo from '@/features/app-icons/assets/camo.webp';
import sunset from '@/features/app-icons/assets/sunset.webp';
import galaxy from '@/features/app-icons/assets/galaxy.webp';
import y2k from '@/features/app-icons/assets/y2k.webp';
import cherryBlossom from '@/features/app-icons/assets/cherry-blossom.webp';
import beanie from '@/features/app-icons/assets/beanie.webp';
import gaming from '@/features/app-icons/assets/gaming.webp';
import circuit from '@/features/app-icons/assets/circuit.webp';
import holoWaves from '@/features/app-icons/assets/holo-waves.webp';
import blush from '@/features/app-icons/assets/blush.webp';
import angry from '@/features/app-icons/assets/angry.webp';
import controller from '@/features/app-icons/assets/controller.webp';
import blurpleTwilight from '@/features/app-icons/assets/blurple-twilight.webp';
import inRainbows from '@/features/app-icons/assets/in-rainbows.webp';
import midnightPrism from '@/features/app-icons/assets/midnight-prism.webp';
import colorWave from '@/features/app-icons/assets/color-wave.webp';

export interface AppIcon {
  /** As Discord names it. */
  id: string;

  source: string;
  name: PlainMessage;
}

export const DEFAULT_ICON_ID = 'AppIcon';

const PIRATE_ID = 'PirateIcon';

/** In place of the default one, unless the user wants Discord's branding. */
export const INKCORD_ICON = inkcord;

/** The first one is there without Nitro too. */
export const APP_ICONS: AppIcon[] = [
  { id: 'AppIcon', source: blurple, name: t.APP_ICON_DEFAULT },
  { id: 'BrandDarkIcon', source: brandDark, name: t.APP_ICON_BRAND_DARK },
  { id: 'MangaIcon', source: manga, name: t.APP_ICON_MANGA },
  { id: 'MatteDarkIcon', source: matteDark, name: t.APP_ICON_MATTE_DARK },
  { id: 'MatteLightIcon', source: matteLight, name: t.APP_ICON_MATTE_LIGHT },
  { id: 'PastelIcon', source: pastel, name: t.APP_ICON_PASTEL },
  { id: 'PirateIcon', source: pirate, name: t.APP_ICON_PIRATE },
  { id: 'CamoIcon', source: camo, name: t.APP_ICON_CAMO },
  { id: 'SunsetIcon', source: sunset, name: t.APP_ICON_SUNSET },
  { id: 'GalaxyIcon', source: galaxy, name: t.APP_ICON_GALAXY },
  { id: 'Y2KIcon', source: y2k, name: t.APP_ICON_Y2K },
  { id: 'CherryBlossomIcon', source: cherryBlossom, name: t.APP_ICON_CHERRY_BLOSSOM },
  { id: 'BeanieIcon', source: beanie, name: t.APP_ICON_BEANIE },
  { id: 'GamingIcon', source: gaming, name: t.APP_ICON_GAMING },
  { id: 'CircuitIcon', source: circuit, name: t.APP_ICON_CIRCUIT },
  { id: 'HoloWavesIcon', source: holoWaves, name: t.APP_ICON_HOLO_WAVES },
  { id: 'BlushIcon', source: blush, name: t.APP_ICON_BLUSH },
  { id: 'AngryIcon', source: angry, name: t.APP_ICON_ANGRY },
  { id: 'ControllerIcon', source: controller, name: t.APP_ICON_CONTROLLER },
  { id: 'BlurpleTwilightIcon', source: blurpleTwilight, name: t.CLIENT_THEMES_GRADIENT_BLURPLE_TWILIGHT },
  { id: 'InRainbowsIcon', source: inRainbows, name: t.APP_ICON_IN_RAINBOWS },
  { id: 'MidnightPrismIcon', source: midnightPrism, name: t.APP_ICON_MIDNIGHT_PRISM },
  { id: 'ColorWaveIcon', source: colorWave, name: t.APP_ICON_COLOR_WAVE },
];

const PIRATE_NAMES = [
  t.APP_ICON_PIRATE,
  t.APP_ICON_PIRATE_1,
  t.APP_ICON_PIRATE_2,
  t.APP_ICON_PIRATE_3,
  t.APP_ICON_PIRATE_4,
];

/** The pirate says something else each time. */
export const pickIconName = ({ id, name }: AppIcon) => {
  const names = id === PIRATE_ID ? PIRATE_NAMES : [name];

  return intl.string(names[Math.floor(Math.random() * names.length)]);
};
