import type { Guild, OnboardingOption, OnboardingPrompt } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { getExtraCount, getRewards } from '@/features/channel-browser/lib/rewards';

interface PromptHelpProps {
  guild: Guild;
  prompt: OnboardingPrompt;
  justPicked: OnboardingOption[];
}

const itemHook = (content: ReactNode, key: string) => (
  <Text key={key} variant="body-xs/medium" color="text-strong">
    {content}
  </Text>
);

/** What the user got for the answers they just picked. */
export const PromptHelp = ({ guild, prompt, justPicked }: PromptHelpProps) => {
  const { roles, channels } = getRewards(guild, justPicked);
  const [role1, role2] = roles;
  const [channel1, channel2] = channels;

  if (roles.length > 0 && channels.length > 0) {
    return intl.format(t.CUSTOMIZE_COMMUNITY_ADD_CHANNELS_AND_ROLES, {
      channelCount: channels.length,
      extraChannelCount: getExtraCount(channels),
      channel1,
      channel2,
      roleCount: roles.length,
      extraRoleCount: getExtraCount(roles),
      role1,
      role2,
      itemHook,
    });
  }

  if (roles.length > 0) {
    return intl.format(t.CUSTOMIZE_COMMUNITY_ADD_ROLES, {
      count: roles.length,
      extraCount: getExtraCount(roles),
      role1,
      role2,
      itemHook,
    });
  }

  if (channels.length > 0) {
    return intl.format(t.CUSTOMIZE_COMMUNITY_ADD_CHANNELS, {
      count: channels.length,
      extraCount: getExtraCount(channels),
      channel1,
      channel2,
      itemHook,
    });
  }

  return prompt.single_select ? null : intl.string(t.ONBOARDING_CHOOSE_ALL_OPTIONS);
};
