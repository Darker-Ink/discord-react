import { intl, t } from '@discord/i18n';
import { TextInput } from 'discord-mana';
import { profileDraft } from '@/features/server-settings/pages/profile/lib/profileValues';
import type { ProfileSectionProps } from '@/features/server-settings/pages/profile/lib/sectionProps';

const MAX_LENGTH = 100;

export const NameSection = ({ values, disabled }: ProfileSectionProps) => (
  <TextInput
    label={intl.string(t.GUILD_PROFILE_SETTINGS_NAME_TITLE)}
    value={values.name}
    maxLength={MAX_LENGTH}
    disabled={disabled}
    onChange={(name) => profileDraft.change({ name })}
  />
);
