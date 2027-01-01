import { MaxLength, Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { getUserDisplayName, TextInput } from 'discord-mana';
import { useId } from 'react';
import type { ProfileForm } from '@/features/settings/pages/profiles/hooks/useProfileForm';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { NameStylesSection } from './NameStylesSection';
import { ProfileSection } from './ProfileSection';
import styles from './NameSection.module.css';

interface NameSectionProps {
  form: ProfileForm;
  error?: string;
}

const NameInput = ({ form, titleId, isLocked = false }: { form: ProfileForm; titleId: string; isLocked?: boolean }) => {
  const { user, guildId, draft, saved, change } = form;

  return (
    <TextInput
      aria-labelledby={titleId}
      value={draft.name ?? saved.name}
      placeholder={guildId ? getUserDisplayName(user) : user.username}
      maxLength={MaxLength.Nickname}
      disabled={isLocked}
      helperText={isLocked ? intl.string(t.CHANGE_IDENTITY_NICKNAME_PERMISSIONS_DISABLED) : undefined}
      spellCheck={false}
      onChange={(name) => change({ name })}
    />
  );
};

/** What the user is called everywhere. */
export const DisplayNameSection = ({ form, error }: NameSectionProps) => {
  const titleId = useId();
  const canStyle = useNitroFeature('profileCustomization');

  return (
    <ProfileSection title={intl.string(t.DISPLAY_NAME)} titleId={titleId} error={error}>
      <NameInput form={form} titleId={titleId} />
      {canStyle && <NameStylesSection form={form} className={styles.styles} />}
    </ProfileSection>
  );
};

/** What the user is called in a server. */
export const NicknameSection = ({ form, error }: NameSectionProps) => {
  const titleId = useId();
  const canStyle = useNitroFeature('profileCustomization');
  const permissions = useGuildPermissions(form.guildId ?? '');
  const canChange = permissions.can(Permissions.ChangeNickname) || permissions.can(Permissions.ManageNicknames);

  return (
    <ProfileSection title={intl.string(t.SERVER_NICKNAME)} titleId={titleId} error={error}>
      <NameInput form={form} titleId={titleId} isLocked={!canChange} />
      {canStyle && <NameStylesSection form={form} className={styles.styles} />}
    </ProfileSection>
  );
};
