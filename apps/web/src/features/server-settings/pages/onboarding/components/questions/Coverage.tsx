import type { Guild, OnboardingPrompt } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChevronSmallDownIcon, ChevronSmallUpIcon, CircleErrorIcon, Clickable, Text } from 'discord-mana';
import { useState } from 'react';
import { useDefaultChannels } from '@/features/server-settings/pages/onboarding/hooks/useDefaultChannels';
import { useTextChannels } from '@/features/server-settings/pages/onboarding/hooks/useTextChannels';
import { getCoverage, GOOD_COVERAGE } from '@/features/server-settings/pages/onboarding/lib/channelCoverage';
import { getChannelIcon } from '@/shared/lib/channelIcon';
import styles from './Coverage.module.css';

interface CoverageProps {
  guild: Guild;
  prompts: OnboardingPrompt[];
}

/** How many channels members can get with the questions, and which ones are left out. */
export const Coverage = ({ guild, prompts }: CoverageProps) => {
  const [isOpen, setOpen] = useState(false);
  const ids = useDefaultChannels(guild.id);
  const { covered, total, missing, percent } = getCoverage(useTextChannels(guild.id), [...ids], prompts);

  const numChannels = Math.max(Math.ceil((GOOD_COVERAGE * total) / 100) - covered, 0);
  const Chevron = isOpen ? ChevronSmallDownIcon : ChevronSmallUpIcon;

  return (
    <div className={styles.coverage}>
      <Clickable className={styles.header} aria-expanded={isOpen} onClick={() => setOpen(!isOpen)}>
        <div className={styles.title}>
          {percent <= GOOD_COVERAGE && <CircleErrorIcon className={styles.warning} size="xs" color="currentColor" />}

          <Text variant="body-xs/medium" color="text-muted">
            {intl.format(t.ONBOARDING_PROMPT_CHANNEL_COVERAGE_MISSING_CHANNELS, {
              numChannelsMissing: missing.length,
            })}
          </Text>
        </div>

        <div className={styles.progress}>
          <div className={styles.track}>
            <div
              className={styles.bar}
              data-good={percent > GOOD_COVERAGE || undefined}
              style={{ translate: `${(percent || 0) - 100}%` }}
            />
          </div>

          <Chevron className={styles.chevron} size="md" color="currentColor" />
        </div>
      </Clickable>

      {isOpen && (
        <div className={styles.details}>
          <Text variant="body-xs/semibold" color="text-muted">
            {intl.string(t.ONBOARDING_PROMPT_CHANNEL_COVERAGE_CHANNELS)}
          </Text>

          <div className={styles.channels}>
            {missing.map((channel) => {
              const { Icon } = getChannelIcon(channel, guild, false);

              return (
                <div key={channel.id} className={styles.channel}>
                  <Text className={styles.name} variant="body-xs/normal" color="interactive-text-active">
                    <Icon size="xxs" color="currentColor" />
                    {channel.name}
                  </Text>
                </div>
              );
            })}
          </div>

          <div className={styles.hint}>
            {numChannels > 0 && <CircleErrorIcon size="xs" color="currentColor" />}

            <Text variant="body-xs/normal" color="text-muted">
              {numChannels > 0
                ? intl.format(t.ONBOARDING_PROMPT_CHANNEL_COVERAGE_ADD_HELP, { numChannels })
                : intl.string(t.GUILD_NO_CHANNELS_HEADER)}
            </Text>
          </div>
        </div>
      )}
    </div>
  );
};
