import { Permissions, type GuildProfile } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading, ScrollerThin, Spinner, Text, GuildProfile as GuildProfileCard } from 'discord-mana';
import { Fragment, useMemo } from 'react';
import { useGuildProfile } from '@/features/server-settings/hooks/useGuildProfile';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { BannerSection } from './components/BannerSection';
import { CardIconButton } from './components/CardIconButton';
import { DescriptionSection } from './components/DescriptionSection';
import { GamesSection } from './components/GamesSection';
import { IconSection } from './components/IconSection';
import { NameSection } from './components/NameSection';
import { ProfileError } from './components/ProfileError';
import { TraitsSection } from './components/TraitsSection';
import { VisibilitySection } from './components/VisibilitySection';
import { profileDraft, toProfileRecord, toProfileValues } from './lib/profileValues';
import styles from './ProfilePage.module.css';

const SECTIONS = [
  NameSection,
  IconSection,
  BannerSection,
  TraitsSection,
  DescriptionSection,
  GamesSection,
  VisibilitySection,
];

const ProfileEditor = ({ profile }: { profile: GuildProfile }) => {
  const saved = useMemo(() => toProfileValues(profile), [profile]);
  const values = profileDraft.useValues(saved);
  const isDisabled = !useGuildPermissions(profile.id).can(Permissions.ManageGuild);

  return (
    <main className={styles.page}>
      <div className={styles.form}>
        <div>
          <Heading variant="heading-lg/semibold" color="text-strong">
            {intl.string(t.GUILD_SETTINGS_PROFILE)}
          </Heading>

          <Text variant="body-sm/medium" color="text-default" className={styles.description}>
            {intl.string(t.GUILD_SETTINGS_PROFILE_DESCRIPTION)}
          </Text>
        </div>

        {SECTIONS.map((Section, index) => (
          <Fragment key={index}>
            {index > 0 && <div className={styles.divider} />}
            <Section profile={profile} values={values} disabled={isDisabled} />
          </Fragment>
        ))}
      </div>

      <div className={styles.preview}>
        <ScrollerThin className={styles.card}>
          <GuildProfileCard
            className={styles.profile}
            profile={toProfileRecord(profile, values)}
            disableCTA
            disableGuildNameClick
            iconOverlay={!isDisabled && <CardIconButton />}
          />
        </ScrollerThin>
      </div>
    </main>
  );
};

export const ProfilePage = () => {
  const { id } = useOpenGuild();
  const profile = useGuildProfile(id);

  if (!profile || profile.isLoading) {
    return (
      <main className={styles.loading}>
        <Spinner />
      </main>
    );
  }

  return profile.value ? <ProfileEditor profile={profile.value} /> : <ProfileError guildId={id} />;
};
