import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AdvancedScrollerThin, Heading, Text } from 'discord-mana';
import { useQuestions } from '@/features/channel-browser/hooks/useQuestions';
import { openChannelBrowser } from '@/features/channel-browser/lib/pages';
import { sortPrompts } from '@/features/channel-browser/lib/sortPrompts';
import { useWindowWidth } from '@/shared/hooks/useWindowSize';
import styles from './CustomizePage.module.css';
import { NoQuestionsIcon } from './NoQuestionsIcon';
import { OwnProfileCard } from './OwnProfileCard';
import { PromptSection } from './PromptSection';

/** From here on there's room for the profile. */
const WIDE = 1344;

/** The server's questions, which give the user roles and channels. */
export const CustomizePage = ({ guild }: { guild: Guild }) => {
  const onboarding = useQuestions(guild.id);
  const isWide = useWindowWidth() >= WIDE;

  if (!onboarding?.prompts.length) {
    return (
      <div className={styles.none}>
        <NoQuestionsIcon />

        <Heading className={styles.noneTitle} variant="heading-sm/semibold">
          {intl.string(t.CUSTOMIZE_COMMUNITY_EMPTY_HEADER)}
        </Heading>

        <Text variant="body-sm/medium">
          {intl.format(t.CUSTOMIZE_COMMUNITY_EMPTY_DESCRIPTION, {
            onBrowseChannels: () => openChannelBrowser(guild.id),
          })}
        </Text>
      </div>
    );
  }

  const { newPrompts, newCount, otherPrompts } = sortPrompts(onboarding);

  const renderPrompts = (prompts: typeof newPrompts) => {
    return prompts.map((prompt) => (
      <PromptSection key={prompt.id} guild={guild} onboarding={onboarding} prompt={prompt} />
    ));
  };

  return (
    <AdvancedScrollerThin orientation="vertical" fade className={styles.scroller}>
      <div className={styles.page}>
        {newPrompts.length > 0 && (
          <>
            <Heading variant="heading-sm/semibold" color="text-strong">
              {intl.format(t.ONBOARDING_PROMPT_ANSWERS_NEW, { count: newCount })}
            </Heading>

            {renderPrompts(newPrompts)}
            <div className={styles.separator} />
          </>
        )}

        {otherPrompts.length > 0 && (
          <>
            <div>
              <Heading variant="heading-sm/semibold" color="text-strong">
                {intl.format(t.ONBOARDING_PROMPT_QUESTIONS_HEADER, { count: otherPrompts.length })}
              </Heading>

              <Text variant="body-xs/normal" color="text-muted">
                {intl.string(t.ONBOARDING_PROMPT_MEMBER_DESCRIPTION)}
              </Text>
            </div>

            {renderPrompts(otherPrompts)}
          </>
        )}
      </div>

      {isWide && <OwnProfileCard guild={guild} />}
    </AdvancedScrollerThin>
  );
};
