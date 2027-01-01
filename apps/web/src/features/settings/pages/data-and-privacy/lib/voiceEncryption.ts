import { intl, t } from '@discord/i18n';
import { voiceEncryption } from '@discord/settings';
import { category, custom, toggle } from '@/features/settings/lib/nodes/define';
import { deviceSetting } from '@/features/settings/lib/values';
import { VerifiedDevices } from '@/features/settings/pages/data-and-privacy/components/VerifiedDevices';
import { helpArticle } from '@/shared/lib/helpArticle';

export const ENCRYPTION_ARTICLE = '25968222946071';

const verifiedDevices = deviceSetting(voiceEncryption, 'verifiedDevices');

const persistentCodes = toggle({
  key: 'persistent_verification_codes_setting',
  title: t.E2EE_ENABLE_PERSISTENT_CODES,

  useDescription: () =>
    intl.format(t.E2EE_PERSISTENT_CODES_DESCRIPTION_V2, { helpArticle: helpArticle(ENCRYPTION_ARTICLE) }),

  ...deviceSetting(voiceEncryption, 'hasPersistentCodes'),
});

const verifiedDeviceList = custom({
  key: 'users_verified_keys_list_setting',
  getSearchTerms: () => [intl.string(t.E2EE_VERIFIED_DEVICES)],
  useIsShown: () => Object.keys(verifiedDevices.useValue()).length > 0,
  Component: VerifiedDevices,
});

export const voiceEncryptionCategory = category({
  key: 'voice_security_category',
  title: t.PRIVACY_AND_SAFETY_VOICE_SECURITY_CATEGORY_TITLE_REDESIGN,

  // Discord only keeps keys in its desktop app.
  useIsShown: () => window.desktop !== undefined,
  items: [persistentCodes, verifiedDeviceList],
});
