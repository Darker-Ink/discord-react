import { intl, t } from '@discord/i18n';
import { GuildVerificationLevel } from 'discord-api-types/v10';
import { Button, CircleErrorIcon, Heading, Text } from 'discord-mana';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { viewAsNewMember } from '@/features/server-settings/lib/viewAsNewMember';
import { useSavedGuide } from '@/features/server-settings/pages/onboarding/hooks/useSavedOnboarding';
import { isGuideValid, switchGuide } from '@/features/server-settings/pages/onboarding/lib/guideDraft';
import { switchOnboarding } from '@/features/server-settings/pages/onboarding/lib/switchOnboarding';
import { PartList } from './PartList';
import styles from './OnboardingReview.module.css';

/** The last step: what's done, and the button that switches it on. */
export const ReviewStep = () => {
  const guild = useOpenGuild();
  const canShowGuide = isGuideValid(guild, useSavedGuide(guild.id));

  const enable = async () => {
    await switchOnboarding(guild.id, true);

    if (canShowGuide) {
      await switchGuide(guild, true);
    }
  };

  return (
    <>
      <div className={styles.parts}>
        <div className={styles.header}>
          <div className={styles.headerText}>
            <Heading variant="heading-sm/semibold">{intl.string(t.GUILD_ONBOARDING_SETUP_REVIEW_TITLE)}</Heading>
            <Text variant="body-xs/normal">{intl.string(t.GUILD_ONBOARDING_SETUP_REVIEW_DESCRIPTION)}</Text>
          </div>

          <div className={styles.headerActions}>
            <Button
              size="sm"
              variant="secondary"
              text={intl.string(t.GUILD_ONBOARDING_SETUP_PREVIEW)}
              onClick={() => void viewAsNewMember(guild.id)}
            />

            <Button
              size="sm"
              text={intl.string(t.GUILD_ONBOARDING_SETUP_REVIEW_ENABLE_ONBOARDING)}
              onClick={() => void enable()}
            />
          </div>
        </div>

        <PartList guild={guild} showsGood />
      </div>

      {guild.verification_level === GuildVerificationLevel.VeryHigh && (
        <div className={styles.note}>
          <CircleErrorIcon className={styles.noteIcon} size="xs" color="currentColor" />

          <Text variant="body-sm/medium" color="text-muted">
            {intl.string(t.GUILD_ONBOARDING_SETUP_PREVIEW_ROLES_WARNING)}
          </Text>
        </div>
      )}
    </>
  );
};
