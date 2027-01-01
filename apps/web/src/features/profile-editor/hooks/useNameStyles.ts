import type { DisplayNameStyles } from '@discord/core';
import { isEqual } from '@discord/core';
import { DisplayNameEffects, DisplayNameFonts, tokens, useToken } from 'discord-mana';
import { useState } from 'react';
import { getFieldState } from '@/features/profile-editor/lib/fieldState';
import { getDefaultColors, getRandomStyles } from '@/features/profile-editor/lib/nameStyleOptions';
import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';

/** What's picked. Each effect keeps its colors while trying others. */
export const useNameStyles = (form: ProfileForm) => {
  const textColor = useToken(tokens.colors.TEXT_DEFAULT).int();
  const { shown: current } = getFieldState(form, 'nameStyles');
  const [font, setFont] = useState<number>(current?.font_id ?? DisplayNameFonts.DEFAULT);
  const [effect, setEffect] = useState<number>(current?.effect_id ?? DisplayNameEffects.SOLID);

  const [colorsByEffect, setColorsByEffect] = useState<Record<number, number[]>>(() => {
    return current?.colors.length ? { [current.effect_id]: current.colors } : {};
  });

  const defaultColors = getDefaultColors(effect, textColor);
  const colors = colorsByEffect[effect] ?? defaultColors;
  const isPlain = effect === DisplayNameEffects.SOLID && isEqual(colors, defaultColors);

  const setColors = (newColors: number[], ofEffect = effect) => {
    setColorsByEffect((others) => ({ ...others, [ofEffect]: newColors }));
  };

  const pickRandom = () => {
    const random = getRandomStyles();

    setFont(random.font);
    setEffect(random.effect);
    setColors(random.colors, random.effect);
  };

  // The color of other text depends on the theme, so it isn't kept.
  const styles: DisplayNameStyles = { font_id: font, effect_id: effect, colors: isPlain ? [] : colors };

  return {
    styles,
    font,
    setFont,
    effect,
    setEffect,
    colors,
    setColors,
    textColor,
    defaultColor: defaultColors[0] ?? textColor,
    pickRandom,

    hasChanges: font !== current?.font_id || effect !== current.effect_id || !isEqual(colors, current.colors),
  };
};
