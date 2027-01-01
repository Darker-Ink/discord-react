import { t } from '@discord/i18n';
import { ShieldLockIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';
import { dataUseCategory } from './lib/dataUse';
import { profilePrivacyCategory } from './lib/profilePrivacy';
import { voiceEncryptionCategory } from './lib/voiceEncryption';

export const dataAndPrivacyPage = page({
  key: 'data_and_privacy_panel',
  title: t.DATA_AND_PRIVACY,
  icon: ShieldLockIcon,
  items: [dataUseCategory, profilePrivacyCategory, voiceEncryptionCategory],
});
