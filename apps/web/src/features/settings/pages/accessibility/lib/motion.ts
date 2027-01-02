import { HelpArticle, StickerAnimation } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { accessibility, TOAST_DURATION } from '@discord/settings';
import { AccessibilityPreferencesContext } from 'discord-mana';
import { useContext } from 'react';
import { helpArticle } from '@/shared/lib/helpArticle';
import { category, radio, slider, toggle } from '@/features/settings/lib/nodes/define';
import { accountSetting, deviceSetting } from '@/features/settings/lib/values';

const TOAST_SECONDS = Array.from(
  { length: TOAST_DURATION.max - TOAST_DURATION.min + 1 },
  (_, index) => TOAST_DURATION.min + index,
);

const motion = deviceSetting(accessibility, 'reducedMotion');
const toastDuration = deviceSetting(accessibility, 'minToastDuration');

const isReducedBySystem = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const useIsReduced = () => useContext(AccessibilityPreferencesContext).reducedMotion.enabled;

export const reducedMotion = toggle({
  key: 'reduced_motion',
  title: t.ACCESSIBILITY_PREFERS_REDUCED_MOTION_ENABLE,

  useDescription: () =>
    intl.format(t.ACCESSIBILITY_PREFERS_REDUCED_MOTION_SUBTITLE, {
      helpdeskArticle: helpArticle(HelpArticle.ReducedMotion),
    }),

  useValue: useIsReduced,
  setValue: (isReduced) => motion.setValue(isReduced ? 'reduce' : 'no-preference'),
});

const syncReducedMotion = toggle({
  key: 'sync_reduced_motion',
  title: t.ACCESSIBILITY_PREFERS_REDUCED_MOTION_AUTO_LABEL,
  useValue: () => motion.useValue() === 'auto',

  // It stays as it is when it's turned off.
  setValue: (isSynced) => motion.setValue(isSynced ? 'auto' : isReducedBySystem() ? 'reduce' : 'no-preference'),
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

/** What reduced motion turns off stays as the user set it, and comes back later. */
const useReducedMotionHint = () => {
  return useIsReduced() ? intl.format(t.ACCESSIBILITY_REDUCED_MOTION_SETTINGS_OVERRIDE, {}) : undefined;
};

const gifAutoPlay = accountSetting('gifAutoPlay');
const animateEmoji = accountSetting('animateEmoji');
const animateStickers = accountSetting('animateStickers');

const animateGifs = toggle({
  key: 'animate_gifs',
  title: t.GIF_AUTO_PLAY_TITLE,
  useDescription: useReducedMotionHint,
  ...gifAutoPlay,
});

const animateEmojis = toggle({
  key: 'animate_emojis',
  title: t.ANIMATE_EMOJI,
  useDescription: useReducedMotionHint,
  ...animateEmoji,
});

const stickers = radio({
  key: 'animate_stickers',
  title: t.STICKERS_AUTO_PLAY_TITLE,
  useDescription: () => (useIsReduced() ? intl.string(t.STICKERS_AUTO_PLAY_HELP_DISABLED) : undefined),
  ...animateStickers,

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
