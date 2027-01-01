import { intl, t } from '@discord/i18n';
import { GuildOnboardingMode } from 'discord-api-types/v10';
import { ChevronSmallDownIcon, ChevronSmallUpIcon, Clickable, Heading, Spinner, Text } from 'discord-mana';
import { useRef, useState } from 'react';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import {
  useIsOnboardingLoading,
  useSavedOnboarding,
} from '@/features/server-settings/pages/onboarding/hooks/useSavedOnboarding';
import { useSaveOnLeave } from '@/features/server-settings/pages/onboarding/hooks/useSaveOnLeave';
import { saveDefaultChannels } from '@/features/server-settings/pages/onboarding/lib/channelsDraft';
import { QuestionEditor } from '@/features/server-settings/pages/onboarding/components/questions/QuestionEditor';
import { ChannelList } from './ChannelList';
import { ChannelPreview } from './ChannelPreview';
import styles from './ChannelsStep.module.css';
import { ModeSwitch } from './ModeSwitch';
import { Recommendations } from './Recommendations';

/** Which channels every new member gets. In the advanced mode also the questions that are asked before joining. */
export const ChannelsStep = () => {
  const guild = useOpenGuild();
  const isLoading = useIsOnboardingLoading(guild.id);
  const isAdvanced = useSavedOnboarding(guild.id).mode === GuildOnboardingMode.OnboardingAdvanced;
  const [isCollapsed, setCollapsed] = useState(false);
  const questionsRef = useRef<HTMLDivElement>(null);

  useSaveOnLeave(guild, saveDefaultChannels);

  if (isLoading) {
    return <Spinner />;
  }

  const Chevron = isCollapsed ? ChevronSmallDownIcon : ChevronSmallUpIcon;
  const title = intl.string(t.GUILD_SETTINGS_DEFAULT_CHANNELS);

  return (
    <div className={styles.columns}>
      <div className={styles.editor}>
        <Clickable
          className={styles.collapse}
          aria-expanded={!isCollapsed}
          aria-label={title}
          onClick={() => setCollapsed(!isCollapsed)}
        >
          <Chevron size="custom" width={16} height={16} color="currentColor" />
        </Clickable>

        <Heading className={styles.title} variant="heading-lg/semibold">
          {title}
        </Heading>

        <Text variant="body-sm/normal" color="text-default">
          {intl.string(t.GUILD_SETTINGS_DEFAULT_CHANNELS_SUBHEADER)}
        </Text>

        <ModeSwitch guildId={guild.id} className={styles.mode} />

        {!isCollapsed && (
          <>
            <Recommendations guild={guild} />
            <ChannelList guild={guild} />
          </>
        )}

        {isAdvanced && (
          <>
            <div className={styles.separator} />

            <Heading className={styles.questionsTitle} variant="heading-lg/semibold">
              {intl.string(t.GUILD_SETTINGS_PRE_JOIN_QUESTIONS_HEADER)}
            </Heading>

            <Text className={styles.questionsText} variant="body-sm/normal" color="text-default">
              {intl.string(t.GUILD_SETTINGS_PRE_JOIN_QUESTIONS_SUBHEADER)}
            </Text>

            <div ref={questionsRef} className={styles.questions}>
              <QuestionEditor guild={guild} only="preJoin" isNarrow />
            </div>
          </>
        )}
      </div>

      <ChannelPreview
        guild={guild}
        onShowQuestions={() => questionsRef.current?.scrollIntoView({ behavior: 'smooth' })}
      />
    </div>
  );
};
