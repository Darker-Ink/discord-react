import { DiscordURL, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GuildOnboardingMode } from 'discord-api-types/v10';
import { Anchor, Heading, Spinner, Text } from 'discord-mana';
import { useEffect, useEffectEvent } from 'react';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import {
  useIsOnboardingLoading,
  useSavedOnboarding,
} from '@/features/server-settings/pages/onboarding/hooks/useSavedOnboarding';
import { useSaveOnLeave } from '@/features/server-settings/pages/onboarding/hooks/useSaveOnLeave';
import { createDefaultPrompt } from '@/features/server-settings/pages/onboarding/lib/questions';
import {
  changePrompts,
  questionsDraft,
  saveQuestions,
} from '@/features/server-settings/pages/onboarding/lib/questionsDraft';
import { ModeSwitch } from '@/features/server-settings/pages/onboarding/components/channels/ModeSwitch';
import { Coverage } from './Coverage';
import { QuestionEditor } from './QuestionEditor';
import styles from './QuestionsStep.module.css';

const save = (guild: Guild) => saveQuestions(guild, { allowsDefault: true });

/** The questions that new members answer to get channels and roles. */
export const QuestionsStep = () => {
  const guild = useOpenGuild();
  const isLoading = useIsOnboardingLoading(guild.id);
  const saved = useSavedOnboarding(guild.id);
  const { prompts } = questionsDraft.useValues(saved);
  const isAdvanced = saved.mode === GuildOnboardingMode.OnboardingAdvanced;

  useSaveOnLeave(guild, save);

  const start = useEffectEvent(() => {
    if (!isAdvanced && prompts.length === 0) {
      changePrompts(guild, [createDefaultPrompt()], { isChecked: false });
    }
  });

  useEffect(() => {
    if (!isLoading) {
      start();
    }
  }, [isLoading]);

  return (
    <>
      <Heading className={styles.title} variant="heading-lg/semibold">
        {intl.string(isAdvanced ? t.ONBOARDING_PROMPT_SETTINGS_HEADER_ADVANCED : t.ONBOARDING_PROMPT_SETTINGS_HEADER)}
      </Heading>

      <Text variant="body-sm/normal" color="text-default">
        {intl.string(t.ONBOARDING_PROMPT_SETTINGS_SUBHEADER)}
      </Text>

      <div className={styles.links}>
        <Anchor href={DiscordURL.OnboardingExamples} target="_blank">
          <Text variant="body-sm/medium" color="text-link">
            {intl.string(t.GUILD_ONBOARDING_OVERVIEW_SEE_EXAMPLES)}
          </Text>
        </Anchor>

        <div className={styles.dot} />
        <ModeSwitch guildId={guild.id} />
      </div>

      <Coverage guild={guild} prompts={prompts} />

      <div className={styles.questions}>
        {isLoading ? <Spinner /> : <QuestionEditor guild={guild} only={isAdvanced ? 'postJoin' : undefined} />}
      </div>
    </>
  );
};
