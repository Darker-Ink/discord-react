import type { Guild, OnboardingOption, OnboardingPrompt } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { client } from '@/shared/lib/client';
import { formatNameOf } from '@/shared/lib/channelNames';
import { getChannel } from '@/shared/lib/guildData';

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

/** Two are named and the others are counted. */
const getExtraCount = (names: string[]) => Math.max(names.length - 2, 0);

/** What the user got for the answers they just picked. */
export const PromptHelp = ({ guild, prompt, justPicked }: PromptHelpProps) => {
  const roleIds = new Set(justPicked.flatMap((option) => option.role_ids));
  const channelIds = new Set(justPicked.flatMap((option) => option.channel_ids));

  const roles = [...roleIds].flatMap((id) => (guild.roles[id] ? `@${guild.roles[id].name}` : []));

  const channels = [...channelIds].flatMap((id) => {
    const channel = getChannel(id);

    return channel && client.permissions.canView(channel) ? formatNameOf(channel, channel.name ?? '') : [];
  });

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
