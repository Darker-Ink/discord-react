import { intl, t, type PlainMessage } from '@discord/i18n';
import {
  AutoModerationActionType,
  AutoModerationRuleTriggerType,
  type APIAutoModerationAction,
} from 'discord-api-types/v10';
import { ChatXIcon, CircleXIcon, ClockWarningIcon, TextIcon, type IconProps } from 'discord-mana';
import type { ComponentType } from 'react';
import { getTimeoutDurations } from '@/features/moderation/lib/timeoutDurations';
import type { AutoModRule, RuleType } from './ruleTypes';

interface ActionInfo {
  name: PlainMessage;
  description: PlainMessage;
  icon: ComponentType<IconProps<'color'>>;
}

const ACTIONS: Record<AutoModerationActionType, ActionInfo> = {
  [AutoModerationActionType.BlockMessage]: {
    name: t.GUILD_AUTOMOD_ACTIONS_BLOCK_MESSAGE_NAME,
    description: t.GUILD_AUTOMOD_ACTIONS_BLOCK_MESSAGE_DESCRIPTION,
    icon: CircleXIcon,
  },

  [AutoModerationActionType.SendAlertMessage]: {
    name: t.GUILD_AUTOMOD_ACTIONS_FLAG_TO_CHANNEL_NAME,
    description: t.GUILD_AUTOMOD_ACTIONS_FLAG_TO_CHANNEL_DESCRIPTION,
    icon: TextIcon,
  },

  [AutoModerationActionType.Timeout]: {
    name: t.GUILD_AUTOMOD_ACTIONS_DISABLE_GUILD_COMMUNICATION_FOR_USER,
    description: t.GUILD_AUTOMOD_ACTIONS_DISABLE_GUILD_COMMUNICATION_FOR_USER_DESCRIPTION,
    icon: ClockWarningIcon,
  },

  [AutoModerationActionType.BlockMemberInteraction]: {
    name: t.GUILD_AUTOMOD_ACTIONS_QUARANTINE_USER,
    description: t.GUILD_AUTOMOD_ACTIONS_QUARANTINE_USER_DESCRIPTION,
    icon: ChatXIcon,
  },
};

/** For rules that aren't about words. */
const BLOCK_DESCRIPTIONS: Partial<Record<RuleType, PlainMessage>> = {
  [AutoModerationRuleTriggerType.MentionSpam]: t.GUILD_AUTOMOD_ACTIONS_BLOCK_MESSAGE_DESCRIPTION_MENTION_SPAM,
  [AutoModerationRuleTriggerType.Spam]: t.GUILD_AUTOMOD_ACTIONS_BLOCK_MESSAGE_DESCRIPTION_ML_SPAM,
};

export const getActionInfo = (type: AutoModerationActionType, ruleType: RuleType) => {
  const { name, description, icon } = ACTIONS[type];
  const isBlock = type === AutoModerationActionType.BlockMessage;

  return {
    icon,
    name: intl.string(name),
    description: intl.string((isBlock && BLOCK_DESCRIPTIONS[ruleType]) || description),
  };
};

export const getDurationName = ({ metadata }: APIAutoModerationAction) => {
  return getTimeoutDurations().find(({ value }) => value === metadata?.duration_seconds)?.label;
};

export const findAction = ({ actions }: AutoModRule, type: AutoModerationActionType) => {
  return actions.find((action) => action.type === type);
};
