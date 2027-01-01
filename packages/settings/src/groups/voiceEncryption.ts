import { defineSettings } from '@settings/defineSettings';
import { data, flag } from '@settings/definitions';
import { t } from '@discord/i18n';

/** User id, then the key of a device, then when it was verified in milliseconds. */
export type VerifiedDevices = Record<string, Record<string, number>>;

export const voiceEncryption = defineSettings({
  id: 'voiceEncryption',
  title: t.PRIVACY_AND_SAFETY_VOICE_SECURITY_CATEGORY_TITLE_REDESIGN,
  hasOwnPage: true,
  settings: {
    /** Keeps the key of this device between calls. */
    hasPersistentCodes: flag(false),

    verifiedDevices: data<VerifiedDevices>({
      default: {},
      isValid: (value): value is VerifiedDevices => typeof value === 'object' && value !== null,
    }),
  },
});
