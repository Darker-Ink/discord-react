import { DiscordURL } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Anchor, Heading, Switch, Text } from 'discord-mana';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { viewAsNewMember } from '@/features/server-settings/lib/viewAsNewMember';
import { useSavedOnboarding } from '@/features/server-settings/pages/onboarding/hooks/useSavedOnboarding';
import { switchOnboarding } from '@/features/server-settings/pages/onboarding/lib/switchOnboarding';
import { ModeSwitch } from '@/features/server-settings/pages/onboarding/components/channels/ModeSwitch';
import styles from './OnboardingOverview.module.css';
import { PartList } from './PartList';

/** Once it was switched on: its switch, and the way to each part. */
export const OnboardingOverview = () => {
  const guild = useOpenGuild();
  const { enabled } = useSavedOnboarding(guild.id);

  return (
    <>
      <Heading className={styles.title} variant="heading-lg/semibold" color="text-strong">
        {intl.string(t.GUILD_SETTINGS_ONBOARDING)}
      </Heading>

      <Text className={styles.title} variant="body-md/normal" color="text-default">
        {intl.string(t.GUILD_ONBOARDING_OVERVIEW_SUBTITLE)}
      </Text>

      <div className={styles.links}>
        <Anchor href={DiscordURL.OnboardingExamples} target="_blank">
          <Text variant="body-sm/medium" color="text-link">
            {intl.string(t.GUILD_ONBOARDING_OVERVIEW_SEE_EXAMPLES)}
          </Text>
        </Anchor>

        <div className={styles.dot} />

        <Anchor onClick={() => void viewAsNewMember(guild.id)}>
          <Text variant="body-sm/medium" color="text-link">
            {intl.string(t.GUILD_ONBOARDING_SETUP_PREVIEW)}
          </Text>
        </Anchor>

        <div className={styles.dot} />
        <ModeSwitch guildId={guild.id} />
      </div>

      <div className={styles.parts}>
        <div className={styles.switch}>
          <Switch
            label={intl.string(
              enabled ? t.GUILD_ONBOARDING_OVERVIEW_TITLE_ENABLED : t.GUILD_ONBOARDING_OVERVIEW_TITLE_DISABLED,
            )}
            description={intl.string(
              enabled ? t.GUILD_ONBOARDING_OVERVIEW_SUBTITLE_ENABLED : t.GUILD_ONBOARDING_OVERVIEW_SUBTITLE_DISABLED,
            )}
            checked={enabled}
            onChange={() => void switchOnboarding(guild.id, !enabled)}
          />
        </div>

        <PartList guild={guild} showsGood={false} />
      </div>
    </>
  );
};
