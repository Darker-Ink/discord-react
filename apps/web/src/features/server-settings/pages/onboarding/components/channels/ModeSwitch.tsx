import { intl, t } from '@discord/i18n';
import { GuildOnboardingMode } from 'discord-api-types/v10';
import { Anchor, Text } from 'discord-mana';
import { disableAdvancedOnboarding, enableAdvancedOnboarding } from '@/features/server-settings/lib/settingsConfirms';
import { useSavedOnboarding } from '@/features/server-settings/pages/onboarding/hooks/useSavedOnboarding';

interface ModeSwitchProps {
  guildId: string;
  className?: string;
}

/** In the advanced mode, questions before joining count for the channels that new members get. */
export const ModeSwitch = ({ guildId, className }: ModeSwitchProps) => {
  const isAdvanced = useSavedOnboarding(guildId).mode === GuildOnboardingMode.OnboardingAdvanced;
  const confirm = isAdvanced ? disableAdvancedOnboarding : enableAdvancedOnboarding;

  return (
    <div className={className}>
      <Anchor onClick={() => void confirm.open({ guildId })}>
        <Text variant="body-sm/medium" color="text-link">
          {intl.string(isAdvanced ? t.ONBOARDING_DEFAULT_MODE_TOGGLE : t.ONBOARDING_ADVANCED_MODE_TOGGLE)}
        </Text>
      </Anchor>
    </div>
  );
};
