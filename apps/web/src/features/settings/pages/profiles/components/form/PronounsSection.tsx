import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { TextInput } from 'discord-mana';
import { useId } from 'react';
import type { ProfileForm } from '@/features/settings/pages/profiles/hooks/useProfileForm';
import { ProfileSection } from './ProfileSection';

export const PronounsSection = ({ form: { draft, saved, errors, change } }: { form: ProfileForm }) => {
  const titleId = useId();

  return (
    <ProfileSection title={intl.string(t.USER_SETTINGS_PRONOUNS)} titleId={titleId} error={errors.pronouns}>
      <TextInput
        aria-labelledby={titleId}
        value={draft.pronouns ?? saved.pronouns}
        placeholder={intl.string(t.USER_SETTINGS_PRONOUNS_PLACEHOLDER)}
        maxLength={MaxLength.Pronouns}
        spellCheck={false}
        onChange={(pronouns) => change({ pronouns })}
      />
    </ProfileSection>
  );
};
