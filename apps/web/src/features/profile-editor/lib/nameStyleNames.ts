import { intl, t } from '@discord/i18n';
import { DisplayNameEffects, DisplayNameFonts } from 'discord-mana';

const FONTS = {
  [DisplayNameFonts.DEFAULT]: t.DISPLAY_NAME_FONT_DEFAULT,
  [DisplayNameFonts.CHERRY_BOMB]: t.DISPLAY_NAME_FONT_CHERRY_BOMB,
  [DisplayNameFonts.CHICLE]: t.DISPLAY_NAME_FONT_CHICLE,
  [DisplayNameFonts.MUSEO_MODERNO]: t.DISPLAY_NAME_FONT_MUSEO_MODERNO,
  [DisplayNameFonts.NEO_CASTEL]: t.DISPLAY_NAME_FONT_NEO_CASTEL,
  [DisplayNameFonts.PIXELIFY]: t.DISPLAY_NAME_FONT_PIXELIFY,
  [DisplayNameFonts.SINISTRE]: t.DISPLAY_NAME_FONT_SINISTRE,
  [DisplayNameFonts.ZILLA_SLAB]: t.DISPLAY_NAME_FONT_ZILLA_SLAB,
  [DisplayNameFonts.PLAYPEN_SANS]: t.DISPLAY_NAME_FONT_MONKEY_BARS,
  [DisplayNameFonts.ORBITRON]: t.DISPLAY_NAME_FONT_MAINFRAME,
  [DisplayNameFonts.NEW_ROCKER]: t.DISPLAY_NAME_FONT_HEADBANG,
  [DisplayNameFonts.KALAM]: t.DISPLAY_NAME_FONT_JOURNAL,
  [DisplayNameFonts.HEXAGON]: t.DISPLAY_NAME_FONT_HEXAGON,
};

const EFFECTS = {
  [DisplayNameEffects.SOLID]: t.DISPLAY_NAME_EFFECT_SOLID,
  [DisplayNameEffects.GRADIENT]: t.DISPLAY_NAME_EFFECT_GRADIENT,
  [DisplayNameEffects.NEON]: t.DISPLAY_NAME_EFFECT_NEON,
  [DisplayNameEffects.TOON]: t.DISPLAY_NAME_EFFECT_TOON,
  [DisplayNameEffects.POP]: t.DISPLAY_NAME_EFFECT_POP,
  [DisplayNameEffects.GUMMY]: t.DISPLAY_NAME_EFFECT_GUMMY,
  [DisplayNameEffects.PRISM]: t.DISPLAY_NAME_EFFECT_PRISM,
};

/** An unknown one looks like the default, so it's called that too. */
export const getFontName = (id: number) => {
  return intl.string(FONTS[id as keyof typeof FONTS] ?? t.DISPLAY_NAME_FONT_DEFAULT);
};

export const getEffectName = (id: number) => {
  return intl.string(EFFECTS[id as keyof typeof EFFECTS] ?? t.DISPLAY_NAME_EFFECT_SOLID);
};
