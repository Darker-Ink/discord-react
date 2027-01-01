import { intl, t } from '@discord/i18n';
import { UserBio, UserProfileSection } from 'discord-mana';
import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { NitroMark } from '@/shared/components/NitroMark';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { useStreamerMode } from '@/shared/lib/streamerMode';
import { BioField } from './BioField';

/** The bio on the profile. In a server it can only be another one with Nitro. */
export const BioSection = ({ form }: { form: ProfileForm }) => {
  const hasNitro = useNitroFeature('profileCustomization');
  const isHidden = useStreamerMode('hidesPersonalInfo');
  const isServer = form.guildId !== null;
  const isLocked = isServer && !hasNitro;

  if (isHidden || (isLocked && !form.main.bio)) {
    return null;
  }

  return (
    <UserProfileSection
      heading={intl.string(isServer && hasNitro ? t.USER_PROFILE_EDITING_SERVER_BIO : t.USER_PROFILE_BIO)}
      headingIcon={isServer && hasNitro ? <NitroMark size="xxs" color="currentColor" /> : undefined}
      headingVariant="body-xs/medium"
      headingColor="text-subtle"
    >
      {isLocked ? <UserBio userBio={form.main.bio} textColor="text-muted" /> : <BioField form={form} />}
    </UserProfileSection>
  );
};
