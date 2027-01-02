import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { choice, data, flag } from '@settings/definitions';

/** In pixels. */
export const FONT_SIZES = [12, 14, 15, 16, 18, 20, 24] as const;
export const MESSAGE_GROUP_SPACINGS = [0, 4, 8, 16, 24] as const;

export type MessageGroupSpacing = (typeof MESSAGE_GROUP_SPACINGS)[number];

/** In percent. */
export const ZOOM_LEVELS = [50, 67, 75, 80, 90, 100, 110, 125, 150, 175, 200] as const;

/** In seconds. */
export const TOAST_DURATION = { min: 3, max: 20 };

const isBetween =
  (min: number, max: number) =>
  (value: unknown): value is number =>
    typeof value === 'number' && value >= min && value <= max;

/** Only for this device, like in Discord. */
export const accessibility = defineSettings({
  id: 'accessibility',
  title: t.ACCESSIBILITY,
  hasOwnPage: true,
  settings: {
    fontSize: choice(FONT_SIZES, 16),
    alwaysUnderlineLinks: flag(false),
    displayNameStyles: flag(true),

    /** Depends on the message display when it's null. */
    messageGroupSpacing: data<MessageGroupSpacing | null>({
      default: null,

      isValid: (value): value is MessageGroupSpacing | null =>
        value === null || MESSAGE_GROUP_SPACINGS.some((spacing) => spacing === value),
    }),

    zoom: choice(ZOOM_LEVELS, 100),

    /** From 0 to 1. */
    saturation: data<number>({ default: 1, isValid: isBetween(0, 1) }),

    desaturateUserColors: flag(false),
    highContrast: flag(false),
    syncForcedColors: flag(true),
    roleStyle: choice(['username', 'dot', 'hidden'], 'username'),
    officialMessageStyle: choice(['default', 'no_text_color', 'no_gradient', 'hidden'], 'default'),
    switchIcons: flag(false),
    reducedMotion: choice(['auto', 'reduce', 'no-preference'], 'auto'),

    /** Settings that someone changed after reduced motion had turned them off, which count again since then. */
    motionExceptions: data<string[]>({
      default: [],
      isValid: (value): value is string[] => Array.isArray(value) && value.every((name) => typeof name === 'string'),
    }),

    /** In seconds. */
    minToastDuration: data<number>({ default: 3, isValid: isBetween(TOAST_DURATION.min, TOAST_DURATION.max) }),

    /** Of text-to-speech, where 1 is normal. */
    speechRate: data<number>({ default: 1, isValid: isBetween(0, 10) }),
  },
});
