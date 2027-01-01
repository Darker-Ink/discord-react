import { Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading } from 'discord-mana';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import styles from './BoostPerksPage.module.css';
import { BannerSection } from './components/BannerSection';
import { InviteBackgroundSection } from './components/InviteBackgroundSection';
import { ProgressBarSection } from './components/ProgressBarSection';
import { VanityUrlSection } from './components/VanityUrlSection';
import { boostPerksDraft } from './lib/boostPerksValues';

export const BoostPerksPage = () => {
  const guild = useOpenGuild();
  const values = boostPerksDraft.useValues(guild);
  const permissions = useGuildPermissions(guild.id);
  const isDisabled = !permissions.can(Permissions.ManageGuild);

  return (
    <main className={styles.page}>
      <Heading variant="heading-lg/semibold" color="text-strong">
        {intl.string(t.GUILD_SETTINGS_BOOST_PERKS)}
      </Heading>

      <ProgressBarSection isShown={values.premium_progress_bar_enabled} disabled={isDisabled} />
      <div className={styles.divider} />
      <BannerSection guild={guild} banner={values.banner} disabled={isDisabled} />
      <div className={styles.divider} />
      <InviteBackgroundSection guild={guild} splash={values.splash} disabled={isDisabled} />

      {permissions.can(Permissions.Administrator) && (
        <>
          <div className={styles.divider} />
          <VanityUrlSection guild={guild} />
        </>
      )}
    </main>
  );
};
