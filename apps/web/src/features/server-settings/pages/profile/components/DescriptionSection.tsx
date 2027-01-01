import { intl, t } from '@discord/i18n';
import { TextArea } from 'discord-mana';
import { profileDraft } from '@/features/server-settings/pages/profile/lib/profileValues';
import type { ProfileSectionProps } from '@/features/server-settings/pages/profile/lib/sectionProps';

const MAX_LENGTH = 300;

export const DescriptionSection = ({ values, disabled }: ProfileSectionProps) => (
  <TextArea
    label={intl.string(t.GUILD_PROFILE_SETTINGS_DESCRIPTION_TITLE)}
    description={intl.string(t.GUILD_PROFILE_SETTINGS_DESCRIPTION_DESCRIPTION)}
    placeholder={intl.string(t.SERVER_DESCIPTION_EMPTY)}
    value={values.description}
    maxLength={MAX_LENGTH}
    disabled={disabled}
    onChange={(description) => profileDraft.change({ description })}
  />
);
