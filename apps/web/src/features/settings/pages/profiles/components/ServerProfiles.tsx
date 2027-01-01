import type { Guild, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Spinner, Text } from 'discord-mana';
import { useEditedServer } from '@/features/settings/pages/profiles/hooks/useEditedServer';
import { useProfileForm } from '@/features/settings/pages/profiles/hooks/useProfileForm';
import { useQuarantineErrors } from '@/features/settings/pages/profiles/hooks/useQuarantineErrors';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { helpArticle } from '@/shared/lib/helpArticle';
import { AboutMeSection } from './form/AboutMeSection';
import { CollectibleSections } from './form/CollectibleSections';
import { ThemeSection } from './form/ColorSections';
import { AvatarSection, BannerSection } from './form/ImageSections';
import { NicknameSection } from './form/NameSection';
import { NameStylesSection } from './form/NameStylesSection';
import { PronounsSection } from './form/PronounsSection';
import { ServerPicker } from './form/ServerPicker';
import { NoServers } from './NoServers';
import { ProfileLayout } from './ProfileLayout';

const HELP_ARTICLE = '4409388345495';

interface ServerProfileProps {
  user: User;
  guild: Guild;
}

/** How the user looks in one server. Without Nitro that's only their name and pronouns. */
const ServerProfile = ({ user, guild }: ServerProfileProps) => {
  const form = useProfileForm(user, guild.id);
  const hasNitro = useNitroFeature('profileCustomization');
  const quarantined = useQuarantineErrors(user.id, guild.id, true);
  const nitroProps = { form, isNitro: true, isDisabled: !hasNitro };

  if (!form.isLoaded) {
    return <Spinner />;
  }

  return (
    <>
      <ServerPicker guildId={guild.id} />

      <ProfileLayout
        form={form}
        previewTitle={intl.formatToPlainString(t.USER_SETTINGS_PROFILE_PREVIEW_IN_GUILD, { guildName: guild.name })}
      >
        <NicknameSection form={form} error={form.errors.nick ?? form.errors.username ?? quarantined.name} />
        <PronounsSection form={form} />
        <AvatarSection {...nitroProps} />
        <CollectibleSections {...nitroProps} fields={['avatarDecoration']} />
        {!hasNitro && <NameStylesSection form={form} isDisabled />}
        <CollectibleSections {...nitroProps} fields={['nameplate', 'effect', 'frame']} />
        <BannerSection {...nitroProps} />
        <ThemeSection form={form} isDisabled={!hasNitro} />

        <AboutMeSection
          {...nitroProps}
          placeholder={intl.string(t.USER_SETTINGS_GUILD_ABOUT_ME_PLACEHOLDER)}
          error={form.errors.bio ?? quarantined.bio}
        />
      </ProfileLayout>
    </>
  );
};

export const ServerProfiles = ({ user }: { user: User }) => {
  const guild = useEditedServer();

  return (
    <>
      <Text variant="body-sm/normal">
        {intl.format(t.USER_SETTINGS_GUILD_PROFILES_DESCRIPTION, { helpCenterLink: helpArticle(HELP_ARTICLE) })}
      </Text>

      {guild ? <ServerProfile key={guild.id} user={user} guild={guild} /> : <NoServers />}
    </>
  );
};
