import type { DisplayNameStyles } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { int2hex } from 'discord-mana';
import { getEffectName, getFontName } from './nameStyleNames';

/** For screen readers. */
export const describeNameStyles = ({ font_id: fontId, effect_id: effectId, colors }: DisplayNameStyles) => {
  return intl.formatToPlainString(t.USER_PROFILE_DISPLAY_NAME_STYLES_VALUE_A11Y_DESCRIPTION, {
    fontName: getFontName(fontId),
    effectName: getEffectName(effectId),
    colors: colors.map(int2hex).join(', '),
  });
};
