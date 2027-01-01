import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { GuildOnboardingMode } from 'discord-api-types/v10';
import { FriendsIcon, SignPostIcon, Switch, TextIcon } from 'discord-mana';
import {
  useSavedGuide,
  useSavedOnboarding,
} from '@/features/server-settings/pages/onboarding/hooks/useSavedOnboarding';
import { useTextChannels } from '@/features/server-settings/pages/onboarding/hooks/useTextChannels';
import {
  getCoverage,
  getGuaranteed,
  getIncluded,
  GOOD_COVERAGE,
} from '@/features/server-settings/pages/onboarding/lib/channelCoverage';
import { isGuideEmpty, isGuideValid, switchGuide } from '@/features/server-settings/pages/onboarding/lib/guideDraft';
import { goToStep } from '@/features/server-settings/pages/onboarding/lib/steps';
import styles from './PartList.module.css';
import { PartRow, type PartStatus } from './PartRow';

interface PartProps {
  guild: Guild;

  /** Says "Good" too, not only what's wrong. */
  showsGood: boolean;
}

const ChannelsPart = ({ guild, showsGood }: PartProps) => {
  const { default_channel_ids: ids, prompts, mode } = useSavedOnboarding(guild.id);
  const channels = useTextChannels(guild.id);
  const isAdvanced = mode === GuildOnboardingMode.OnboardingAdvanced;

  const numDefaultChannels = getIncluded(guild, channels, ids).length;
  const numFromQuestions = getGuaranteed(guild, channels, ids, prompts).length - numDefaultChannels;
  const hasStarted = numDefaultChannels > 0 || isAdvanced;

  return (
    <PartRow
      icon={TextIcon}
      title={intl.string(isAdvanced ? t.GUILD_SETTINGS_DEFAULT_CHANNELS_ADVANCED : t.GUILD_SETTINGS_DEFAULT_CHANNELS)}
      description={
        isAdvanced
          ? intl.formatToPlainString(t.GUILD_ONBOARDING_SETUP_REVIEW_NUM_DEFAULT_CHANNELS_ADVANCED, {
              numDefaultChannels,
              numFromQuestions,
            })
          : intl.formatToPlainString(t.GUILD_ONBOARDING_SETUP_REVIEW_NUM_DEFAULT_CHANNELS, { numDefaultChannels })
      }
      hasStarted={hasStarted}
      status={hasStarted && showsGood ? 'good' : 'none'}
      onEdit={() => goToStep(guild.id, 'channels')}
    />
  );
};

const QuestionsPart = ({ guild, showsGood }: PartProps) => {
  const { default_channel_ids: ids, prompts, mode } = useSavedOnboarding(guild.id);
  const { covered, total, percent } = getCoverage(useTextChannels(guild.id), ids, prompts);
  const hasStarted = prompts.length > 0;

  const getStatus = (): PartStatus => {
    if (!hasStarted) {
      return 'none';
    }

    if (percent < GOOD_COVERAGE) {
      return 'warning';
    }

    return showsGood ? 'good' : 'none';
  };

  return (
    <PartRow
      icon={FriendsIcon}
      title={intl.string(
        mode === GuildOnboardingMode.OnboardingAdvanced
          ? t.ONBOARDING_PROMPT_SETTINGS_HEADER_ADVANCED
          : t.ONBOARDING_PROMPT_SETTINGS_HEADER,
      )}
      description={intl.format(t.ONBOARDING_PROMPT_CHANNEL_COVERAGE, {
        numChannels: covered,
        numTotalChannels: total,

        channelsHook: (children, key) => (
          <span key={key} className={percent > GOOD_COVERAGE ? styles.enough : styles.few}>
            {children}
          </span>
        ),
      })}
      hasStarted={hasStarted}
      status={getStatus()}
      onEdit={() => goToStep(guild.id, 'questions')}
    />
  );
};

const GuidePart = ({ guild, showsGood }: PartProps) => {
  const guide = useSavedGuide(guild.id);
  const isOnboardingOn = useSavedOnboarding(guild.id).enabled;
  const isValid = isGuideValid(guild, guide);
  const hasStarted = !isGuideEmpty(guide);

  const getDescription = () => {
    if (!isValid) {
      return t.GUILD_SETTINGS_ONBOARDING_HOME_REVIEW_INVALID_DESCRIPTION;
    }

    return hasStarted
      ? t.GUILD_SETTINGS_ONBOARDING_HOME_REVIEW_DESCRIPTION
      : t.GUILD_SETTINGS_ONBOARDING_HOME_REVIEW_NOT_STARTED_DESCRIPTION;
  };

  const getStatus = (): PartStatus => {
    if (!isValid) {
      return 'required';
    }

    return hasStarted && showsGood ? 'good' : 'none';
  };

  return (
    <PartRow
      icon={SignPostIcon}
      title={intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_REVIEW_TITLE)}
      description={intl.string(getDescription())}
      hasStarted={hasStarted}
      status={getStatus()}
      onEdit={() => goToStep(guild.id, 'guide')}
    >
      {hasStarted && isOnboardingOn && (
        <div className={styles.switch}>
          <Switch
            checked={guide.enabled}
            disabled={!isValid}
            aria-label={intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_REVIEW_TITLE)}
            onChange={() => void switchGuide(guild, !guide.enabled)}
          />
        </div>
      )}
    </PartRow>
  );
};

/** Everything that onboarding is made of. */
export const PartList = (props: PartProps) => (
  <>
    <ChannelsPart {...props} />
    <div className={clsx(styles.divider, styles.thick)} />
    <QuestionsPart {...props} />
    <div className={styles.divider} />
    <GuidePart {...props} />
  </>
);
