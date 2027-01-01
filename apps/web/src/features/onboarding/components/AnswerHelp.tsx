import type { Guild, OnboardingPrompt } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { ReactNode } from 'react';
import { getExtraCount, getRewards } from '@/features/channel-browser/lib/rewards';
import styles from './AnswerHelp.module.css';

interface AnswerHelpProps {
  guild: Guild;
  prompt: OnboardingPrompt;

  /** Ids of the picked options. */
  answers: string[];
}

const itemHook = (content: ReactNode, key: string) => (
  <span key={key} className={styles.item}>
    {content}
  </span>
);

const describeChannels = (names: string[]) => {
  const [channel1, channel2] = names;

  return intl.format(t.ONBOARDING_HELP_TEXT_ADD_CHANNELS, {
    count: names.length,
    extraCount: getExtraCount(names),
    channel1,
    channel2,
    itemHook,
  });
};

const describeRoles = (names: string[], isMore: boolean) => {
  const [role1, role2] = names;

  return intl.format(isMore ? t.ONBOARDING_HELP_TEXT_ADD_ROLES_ALSO : t.ONBOARDING_HELP_TEXT_ADD_ROLES, {
    count: names.length,
    extraCount: getExtraCount(names),
    role1,
    role2,
    itemHook,
  });
};

/** What the user will get for their answers. */
export const AnswerHelp = ({ guild, prompt, answers }: AnswerHelpProps) => {
  const { roles, channels } = getRewards(
    guild,
    prompt.options.filter(({ id }) => answers.includes(id)),
  );

  if (roles.length === 0 && channels.length === 0) {
    return prompt.single_select ? null : intl.string(t.ONBOARDING_CHOOSE_ALL_OPTIONS);
  }

  return (
    <>
      {channels.length > 0 && describeChannels(channels)}{' '}
      {roles.length > 0 && describeRoles(roles, channels.length > 0)}
    </>
  );
};
