import { StickerAnimation, type UserSettingValue } from '@discord/core';
import { accessibility } from '@discord/settings';
import { useAccountSetting } from './useAccountSetting';
import { useReducedMotion } from './useReducedMotion';

export type AnimationSetting = 'gifAutoPlay' | 'animateEmoji' | 'animateStickers';

const REDUCED = {
  gifAutoPlay: false,
  animateEmoji: false,
  animateStickers: StickerAnimation.OnInteraction,
} satisfies { [Name in AnimationSetting]: UserSettingValue<Name> };

/** Reduced motion turns these settings off, until they're changed again. */
export const useIsTurnedOffByMotion = (name: AnimationSetting) => {
  const isReduced = useReducedMotion();
  const exceptions = accessibility.use('motionExceptions');

  return isReduced && !exceptions.includes(name);
};

/** What counts right now, which isn't always what's saved in the account. */
export const useAnimationSetting = <Name extends AnimationSetting>(name: Name): UserSettingValue<Name> => {
  const setting = useAccountSetting(name);
  const isTurnedOff = useIsTurnedOffByMotion(name);

  return isTurnedOff && setting !== StickerAnimation.Never ? (REDUCED[name] as UserSettingValue<Name>) : setting;
};
