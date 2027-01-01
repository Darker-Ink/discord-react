import { intl, t } from '@discord/i18n';
import {
  DISPLAY_NAME_EFFECT_DEFAULT_COLORS,
  DISPLAY_NAME_GRADIENT_COLORS,
  DISPLAY_NAME_GUMMY_COLORS,
  DISPLAY_NAME_PRISM_COLORS,
  DISPLAY_NAME_SOLID_COLORS,
  DisplayNameEffects,
  DisplayNameFonts,
  int2hex,
} from 'discord-mana';

/** In the order the picker has them. */
export const FONTS: number[] = [
  DisplayNameFonts.DEFAULT,
  DisplayNameFonts.ZILLA_SLAB,
  DisplayNameFonts.CHERRY_BOMB,
  DisplayNameFonts.CHICLE,
  DisplayNameFonts.MUSEO_MODERNO,
  DisplayNameFonts.NEO_CASTEL,
  DisplayNameFonts.PIXELIFY,
  DisplayNameFonts.SINISTRE,
  DisplayNameFonts.PLAYPEN_SANS,
  DisplayNameFonts.ORBITRON,
  DisplayNameFonts.NEW_ROCKER,
  DisplayNameFonts.KALAM,
];

export const EFFECTS: number[] = [
  DisplayNameEffects.SOLID,
  DisplayNameEffects.GRADIENT,
  DisplayNameEffects.NEON,
  DisplayNameEffects.TOON,
  DisplayNameEffects.POP,
  DisplayNameEffects.GUMMY,
  DisplayNameEffects.PRISM,
];

const PRESETS: Record<number, number[][]> = {
  [DisplayNameEffects.GRADIENT]: DISPLAY_NAME_GRADIENT_COLORS,
  [DisplayNameEffects.GLOW]: DISPLAY_NAME_GRADIENT_COLORS,
  [DisplayNameEffects.GUMMY]: DISPLAY_NAME_GUMMY_COLORS,
  [DisplayNameEffects.PRISM]: DISPLAY_NAME_PRISM_COLORS,
};

/** The colors an effect can have without mixing one's own. */
export const getColorPresets = (effect: number): number[][] => {
  return PRESETS[effect] ?? DISPLAY_NAME_SOLID_COLORS.map((color) => [color]);
};

export const describePreset = (colors: readonly number[], index: number) => {
  return intl.formatToPlainString(t.DISPLAY_NAME_STYLES_COLOR_PRESET_A11Y_LABEL, {
    number: index + 1,
    hexList: colors.map(int2hex).join(', '),
  });
};

/** A plain name has the color of other text. */
export const getDefaultColors = (effect: number, textColor: number) => {
  return DISPLAY_NAME_EFFECT_DEFAULT_COLORS[effect] ?? [textColor];
};

const pick = <Value>(values: readonly Value[]) => values[Math.floor(Math.random() * values.length)] as Value;

export const getRandomStyles = () => {
  const effect = pick(EFFECTS);

  return { font: pick(FONTS), effect, colors: pick(getColorPresets(effect)) };
};

/** The fonts only have Latin letters. */
export const hasOtherLetters = (name: string) => /\P{Script=Latin}/u.test(name.replace(/[^\p{L}]/gu, ''));
