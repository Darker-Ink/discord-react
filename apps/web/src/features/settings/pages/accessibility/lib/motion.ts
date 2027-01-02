import { HelpArticle, StickerAnimation, type UserSettingValue } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { accessibility, TOAST_DURATION } from '@discord/settings';
import { useAnimationSetting, useIsTurnedOffByMotion, type AnimationSetting } from '@/shared/hooks/useAnimationSetting';
import { isMotionReduced, useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';
import { category, radio, slider, toggle } from '@/features/settings/lib/nodes/define';
import { deviceSetting, type ValueSource } from '@/features/settings/lib/values';

const TOAST_SECONDS = Array.from(
  { length: TOAST_DURATION.max - TOAST_DURATION.min + 1 },
  (_, index) => TOAST_DURATION.min + index,
);

type MotionPreference = typeof accessibility.settings.reducedMotion.default;

const motion = deviceSetting(accessibility, 'reducedMotion');
const toastDuration = deviceSetting(accessibility, 'minToastDuration');

/** Turning reduced motion on turns off everything that moves again, also what was an exception before. */
const setMotion = (setting: MotionPreference) => {
  const wasReduced = isMotionReduced();

  motion.setValue(setting);

  if (wasReduced && !isMotionReduced()) {
    accessibility.set('motionExceptions', []);
  }
};

export const reducedMotion = toggle({
  key: 'reduced_motion',
  title: t.ACCESSIBILITY_PREFERS_REDUCED_MOTION_ENABLE,

  useDescription: () =>
    intl.format(t.ACCESSIBILITY_PREFERS_REDUCED_MOTION_SUBTITLE, {
      helpdeskArticle: helpArticle(HelpArticle.ReducedMotion),
    }),

  useValue: useReducedMotion,
  setValue: (isReduced) => setMotion(isReduced ? 'reduce' : 'no-preference'),
});

const syncReducedMotion = toggle({
  key: 'sync_reduced_motion',
  title: t.ACCESSIBILITY_PREFERS_REDUCED_MOTION_AUTO_LABEL,
  useValue: () => motion.useValue() === 'auto',

  // It stays as it is when it's turned off.
  setValue: (isSynced) => setMotion(isSynced ? 'auto' : isMotionReduced() ? 'reduce' : 'no-preference'),
});

const formatSeconds = (seconds: number) => intl.formatToPlainString(t.DURATION_SECONDS_SHORT, { seconds });

const minToastDuration = slider({
  key: 'toast_duration',
  title: t.ACCESSIBILITY_SETTINGS_TOAST_DURATION_TITLE,
  description: t.ACCESSIBILITY_SETTINGS_TOAST_DURATION_SUBTITLE,
  ...TOAST_DURATION,
  marks: TOAST_SECONDS,
  snapsToMarks: true,
  formatValue: formatSeconds,
  formatMark: (seconds) => (seconds % 5 === 0 || seconds === TOAST_DURATION.min ? formatSeconds(seconds) : undefined),
  useDefaultMark: () => accessibility.settings.minToastDuration.default,
  useValue: toastDuration.useValue,
  onChange: toastDuration.setValue,
});

const animationSetting = <Name extends AnimationSetting>(name: Name): ValueSource<UserSettingValue<Name>> => ({
  useValue: () => useAnimationSetting(name),

  setValue: (value) => {
    const exceptions = accessibility.get('motionExceptions');

    if (isMotionReduced() && !exceptions.includes(name)) {
      accessibility.set('motionExceptions', [...exceptions, name]);
    }

    client.settings.set(name, value);
  },
});

const useReducedMotionHint = (name: AnimationSetting) => {
  return useIsTurnedOffByMotion(name) ? intl.format(t.ACCESSIBILITY_REDUCED_MOTION_SETTINGS_OVERRIDE, {}) : undefined;
};

const animateGifs = toggle({
  key: 'animate_gifs',
  title: t.GIF_AUTO_PLAY_TITLE,
  useDescription: () => useReducedMotionHint('gifAutoPlay'),
  ...animationSetting('gifAutoPlay'),
});

const animateEmojis = toggle({
  key: 'animate_emojis',
  title: t.ANIMATE_EMOJI,
  useDescription: () => useReducedMotionHint('animateEmoji'),
  ...animationSetting('animateEmoji'),
});

const stickers = radio({
  key: 'animate_stickers',
  title: t.STICKERS_AUTO_PLAY_TITLE,

  useDescription: () =>
    useIsTurnedOffByMotion('animateStickers') ? intl.string(t.STICKERS_AUTO_PLAY_HELP_DISABLED) : undefined,

  ...animationSetting('animateStickers'),

  useOptions: () => [
    { name: intl.string(t.STICKERS_ALWAYS_ANIMATE), value: StickerAnimation.Always },
    {
      name: intl.string(t.STICKERS_ANIMATE_ON_INTERACTION),
      desc: intl.string(t.STICKERS_ANIMATE_ON_INTERACTION_DESCRIPTION),
      value: StickerAnimation.OnInteraction,
    },
    { name: intl.string(t.STICKERS_NEVER_ANIMATE), value: StickerAnimation.Never },
  ],
});

export const motionCategory = category({
  key: 'motion_category',
  title: t.ACCESSIBILITY_PREFERS_REDUCED_MOTION,
  items: [reducedMotion, syncReducedMotion, minToastDuration, animateGifs, animateEmojis, stickers],
});
