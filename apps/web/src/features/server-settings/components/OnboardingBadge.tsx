import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { useSavedOnboarding } from '@/features/server-settings/pages/onboarding/hooks/useSavedOnboarding';
import { isSetUp, SETUP_STEPS, useStep } from '@/features/server-settings/pages/onboarding/lib/steps';
import styles from './OnboardingBadge.module.css';

const useStatus = (guild: Guild) => {
  const { enabled } = useSavedOnboarding(guild.id);
  const index = SETUP_STEPS.indexOf(useStep(guild.id));

  if (enabled) {
    return intl.string(t.GUILD_ONBOARDING_ON).toUpperCase();
  }

  if (isSetUp(guild)) {
    return intl.string(t.GUILD_ONBOARDING_OFF).toUpperCase();
  }

  return index === -1
    ? null
    : intl.formatToPlainString(t.GUILD_ONBOARDING_SETUP_STEP_COUNTER, { count: index + 1, total: SETUP_STEPS.length });
};

/** Next to the page's name in the sidebar: whether it's on, or how far the setup is. */
export const OnboardingBadge = ({ guild }: { guild: Guild }) => {
  const status = useStatus(guild);

  return (
    status && (
      <span className={styles.badge}>
        <Text variant="body-md/normal" color="text-muted">
          {status}
        </Text>
      </span>
    )
  );
};
