import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GuildOnboardingMode } from 'discord-api-types/v10';
import { Anchor, CircleInformationIcon, Text, tokens } from 'discord-mana';
import type { ReactNode } from 'react';
import { useDefaultChannels } from '@/features/server-settings/pages/onboarding/hooks/useDefaultChannels';
import { useSavedOnboarding } from '@/features/server-settings/pages/onboarding/hooks/useSavedOnboarding';
import { useTextChannels } from '@/features/server-settings/pages/onboarding/hooks/useTextChannels';
import {
  canEveryoneChat,
  getGuaranteed,
  getIncluded,
} from '@/features/server-settings/pages/onboarding/lib/channelCoverage';
import { questionsDraft } from '@/features/server-settings/pages/onboarding/lib/questionsDraft';
import styles from './ChannelCount.module.css';

interface ChannelCountProps {
  guild: Guild;
  onShowQuestions: () => void;
}

const Note = ({ children }: { children: ReactNode }) => (
  <div className={styles.note}>
    <CircleInformationIcon size="sm" color={tokens.colors.TEXT_MUTED.css} className={styles.icon} />

    <Text variant="body-xs/normal" color="text-muted">
      {children}
    </Text>
  </div>
);

/** How many channels new members get, and in how many of them they can write. */
export const ChannelCount = ({ guild, onShowQuestions }: ChannelCountProps) => {
  const saved = useSavedOnboarding(guild.id);
  const { prompts } = questionsDraft.useValues(saved);
  const ids = useDefaultChannels(guild.id);
  const channels = useTextChannels(guild.id);

  const isAdvanced = saved.mode === GuildOnboardingMode.OnboardingAdvanced;
  const canChat = (channel: (typeof channels)[number]) => canEveryoneChat(guild, channel);

  const total = getGuaranteed(guild, channels, ids, isAdvanced ? prompts : []);
  const chattable = getGuaranteed(guild, channels, ids, isAdvanced ? prompts : [], canChat);
  const fromQuestions = total.length - getIncluded(guild, channels, ids).length;

  return (
    <div className={styles.count}>
      <div className={styles.header}>
        <Text variant="body-xs/semibold" color="text-brand">
          {intl.format(t.DEFAULT_CHANNELS_CHATTABLE_COUNT, { count: chattable.length })}
        </Text>

        <Text variant="body-xs/semibold" color="text-muted">
          {intl.format(t.DEFAULT_CHANNELS_TOTAL_COUNT, { count: total.length })}
        </Text>
      </div>

      {isAdvanced && (
        <>
          <Note>{intl.string(t.DEFAULT_CHANNELS_ADVANCED_EXPLAINER)}</Note>

          <Note>
            {intl.format(t.DEFAULT_CHANNELS_PREVIEW_ADDITIONAL, {
              count: fromQuestions,

              prejoinHook: (children, key) => (
                <Anchor key={key} onClick={onShowQuestions}>
                  <Text tag="span" variant="body-xs/normal" color="text-link">
                    {children}
                  </Text>
                </Anchor>
              ),
            })}
          </Note>
        </>
      )}
    </div>
  );
};
