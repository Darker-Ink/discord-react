import { GuildFeature, type Guild } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import {
  AutoModerationActionType,
  AutoModerationRuleEventType,
  AutoModerationRuleTriggerType,
  type APIAutoModerationRule,
  type APIAutoModerationRuleTriggerMetadata,
} from 'discord-api-types/v10';
import { AtIcon, ChannelListPlusIcon, MenuIcon, type IconProps } from 'discord-mana';
import type { ComponentType } from 'react';
import { SpamIcon } from '@/features/server-settings/pages/automod/components/SpamIcon';
import { createAction } from './actions';

const { BlockMessage, SendAlertMessage, Timeout, BlockMemberInteraction } = AutoModerationActionType;

export interface AutoModRule extends APIAutoModerationRule {
  /** Discord sends it along, but nothing uses it. */
  position?: number;
}

export type RuleType = AutoModerationRuleTriggerType;

interface RuleTypeInfo {
  name: PlainMessage;
  description: PlainMessage;
  icon: ComponentType<IconProps<'color'>>;
  event: AutoModerationRuleEventType;

  /** How many of them a server can have. */
  limit: number;

  /** What it can do, in the order it's shown. */
  actions: AutoModerationActionType[];

  /** What a new one starts with. */
  firstAction: AutoModerationActionType;

  createMetadata: (guild: Guild) => APIAutoModerationRuleTriggerMetadata;
}

const DEFAULT_MENTION_LIMIT = 20;

export const isCommunity = ({ features }: Guild) => features.includes(GuildFeature.Community);

const createWordLists = () => ({ keyword_filter: [], regex_patterns: [], allow_list: [] });

export const RULE_TYPES: Record<RuleType, RuleTypeInfo> = {
  [AutoModerationRuleTriggerType.Keyword]: {
    name: t.GUILD_AUTOMOD_KEYWORD_FILTER_NAME,
    description: t.GUILD_AUTOMOD_KEYWORD_FILTER_DESCRIPTION,
    icon: ChannelListPlusIcon,
    event: AutoModerationRuleEventType.MessageSend,
    limit: 6,
    actions: [BlockMessage, SendAlertMessage, Timeout],
    firstAction: BlockMessage,
    createMetadata: createWordLists,
  },

  [AutoModerationRuleTriggerType.Spam]: {
    name: t.GUILD_AUTOMOD_ML_SPAM_FILTER_NAME,
    description: t.GUILD_AUTOMOD_ML_SPAM_FILTER_DESCRIPTION,
    icon: SpamIcon,
    event: AutoModerationRuleEventType.MessageSend,
    limit: 1,
    actions: [BlockMessage, SendAlertMessage],
    firstAction: BlockMessage,
    createMetadata: () => ({}),
  },

  [AutoModerationRuleTriggerType.KeywordPreset]: {
    name: t.GUILD_AUTOMOD_DEFAULT_KEYWORD_LIST_FILTER_NAME,
    description: t.GUILD_AUTOMOD_DEFAULT_KEYWORD_LIST_DESCRIPTION_TEXT,
    icon: MenuIcon,
    event: AutoModerationRuleEventType.MessageSend,
    limit: 1,
    actions: [BlockMessage, SendAlertMessage],
    firstAction: BlockMessage,
    createMetadata: () => ({ allow_list: [], presets: [] }),
  },

  [AutoModerationRuleTriggerType.MentionSpam]: {
    name: t.GUILD_AUTOMOD_MENTION_SPAM_FILTER_NAME,
    description: t.GUILD_AUTOMOD_MENTION_SPAM_FILTER_DESCRIPTION,
    icon: AtIcon,
    event: AutoModerationRuleEventType.MessageSend,
    limit: 1,
    actions: [BlockMessage, SendAlertMessage, Timeout],
    firstAction: BlockMessage,

    createMetadata: (guild) => ({
      mention_total_limit: DEFAULT_MENTION_LIMIT,
      mention_raid_protection_enabled: isCommunity(guild),
    }),
  },

  [AutoModerationRuleTriggerType.MemberProfile]: {
    name: t.GUILD_AUTOMOD_USER_PROFILE_FILTER_NAME,
    description: t.GUILD_AUTOMOD_USER_PROFILE_FILTER_DESCRIPTION,
    icon: SpamIcon,
    event: AutoModerationRuleEventType.MemberUpdate,
    limit: 1,
    actions: [BlockMemberInteraction, SendAlertMessage],
    firstAction: BlockMemberInteraction,
    createMetadata: createWordLists,
  },
};

interface RuleCategory {
  title: PlainMessage;
  types: RuleType[];
}

/** The kinds of rules that a server can have, in the order they're shown. Only communities can check names. */
export const getRuleCategories = (guild: Guild): RuleCategory[] => [
  ...(isCommunity(guild)
    ? [
        {
          title: t.GUILD_SETTINGS_AUTOMOD_MEMBER_CATEGORY_TITLE,
          types: [AutoModerationRuleTriggerType.MemberProfile],
        },
      ]
    : []),

  {
    title: t.GUILD_SETTINGS_AUTOMOD_CONTENT_CATEGORY_TITLE,
    types: [
      AutoModerationRuleTriggerType.MentionSpam,
      AutoModerationRuleTriggerType.Spam,
      AutoModerationRuleTriggerType.KeywordPreset,
      AutoModerationRuleTriggerType.Keyword,
    ],
  },
];

/** What some servers have from the start. Discord only keeps them once they were changed. */
const DEFAULT_RULE_IDS: ReadonlySet<string> = new Set(['1030554520465440818', '1582570202103681206']);

export const isDefaultRule = ({ id }: AutoModRule) => DEFAULT_RULE_IDS.has(id);

const NEW_RULE_ID = 'new-rule';

/** Discord doesn't know it yet. */
export const isNewRule = ({ id }: AutoModRule) => id.endsWith(NEW_RULE_ID);

export const createRule = (guild: Guild, type: RuleType, userId: string, count: number): AutoModRule => {
  const { name, event, firstAction, createMetadata } = RULE_TYPES[type];
  const title = intl.string(name);

  return {
    id: `${guild.id}-${type}-${NEW_RULE_ID}`,
    name: count > 0 ? `${title} ${count + 1}` : title,
    guild_id: guild.id,
    creator_id: userId,
    event_type: event,
    trigger_type: type,
    trigger_metadata: createMetadata(guild),
    actions: [createAction(firstAction)],
    enabled: true,
    position: 0,
    exempt_roles: [],
    exempt_channels: [],
  };
};
