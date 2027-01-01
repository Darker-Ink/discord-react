import {
  AutoModerationActionType,
  AutoModerationRuleEventType,
  AutoModerationRuleTriggerType,
  ChannelType,
  VideoQualityMode,
} from 'discord-api-types/v10';
import { getLanguageName, intl, t, type PlainMessage } from '@discord/i18n';
import { formatCalendarTime, formatDate } from 'discord-mana';
import { describeAge } from '@/features/invites';
import { getUserTag } from '@/shared/lib/names';
import { findChannelName, findRoleName, findUser, type AuditData } from './auditData';
import type { AuditEntry } from './types';

type Format = (value: unknown, data: AuditData) => string | number | undefined;

type Formats = Partial<Record<string, Format>>;

export const toHex = (color: unknown) => `#${Number(color).toString(16).padStart(6, '0').toUpperCase()}`;

const inQuotes = (values: unknown) => {
  return Array.isArray(values) ? values.map((value) => `'${String(value)}'`).join(', ') : JSON.stringify(values);
};

const named = (names: Partial<Record<number, PlainMessage>>, other?: PlainMessage): Format => {
  return (value) => {
    const message = names[Number(value)] ?? other;

    return message && intl.string(message);
  };
};

/** The names of the ones that still exist. */
const listed = (getName: (data: AuditData, id: unknown) => string | undefined): Format => {
  return (ids, data) => {
    const names = (ids as unknown[]).flatMap((id) => getName(data, id) ?? []);

    return names.join(', ') || intl.string(t.GUILD_SETTINGS_AUDIT_LOG_AUTOMOD_RULE_NONE);
  };
};

const channel: Format = (id) => findChannelName(id);
const time: Format = (value) => formatDate(new Date(String(value)), 'LLLL');

const channelType = named({
  [ChannelType.DM]: t.DM,
  [ChannelType.GroupDM]: t.GROUP_DM,
  [ChannelType.GuildText]: t.TEXT_CHANNEL,
  [ChannelType.GuildForum]: t.FORUM_CHANNEL,
  [ChannelType.GuildMedia]: t.MEDIA_CHANNEL,
  [ChannelType.GuildVoice]: t.VOICE_CHANNEL,
  [ChannelType.GuildStageVoice]: t.STAGE_CHANNEL,
  [ChannelType.GuildAnnouncement]: t.NEWS_CHANNEL,
  [ChannelType.GuildCategory]: t.CATEGORY,
});

const FORMATS: Formats = {
  owner_id: (id, data) => {
    const user = findUser(data, id);

    return user && getUserTag(user);
  },

  channel_id: channel,
  parent_id: channel,
  afk_channel_id: channel,
  system_channel_id: channel,
  rules_channel_id: channel,
  public_updates_channel_id: channel,

  afk_timeout: (seconds) => Number(seconds) / 60,
  bitrate: (bits) => Number(bits) / 1000,
  color: toHex,
  theme_colors: (colors) => (colors as number[]).map(toHex).join(', '),
  max_age: (seconds) => describeAge(Number(seconds)),
  preferred_locale: (code) => getLanguageName(String(code)),

  video_quality_mode: (mode) => {
    return intl.string(mode === VideoQualityMode.Full ? t.VIDEO_QUALITY_MODE_FULL : t.VIDEO_QUALITY_MODE_AUTO);
  },

  scheduled_start_time: time,
  scheduled_end_time: time,
  communication_disabled_until: (value) => formatCalendarTime(new Date(String(value))),
};

const actionType = named(
  {
    [AutoModerationActionType.BlockMessage]: t.GUILD_AUTOMOD_ACTIONS_BLOCK_MESSAGE_NAME,
    [AutoModerationActionType.SendAlertMessage]: t.GUILD_AUTOMOD_ACTIONS_FLAG_TO_CHANNEL_NAME,
    [AutoModerationActionType.Timeout]: t.GUILD_AUTOMOD_ACTIONS_USER_COMMUNICATION_DISABLED,
    [AutoModerationActionType.BlockMemberInteraction]: t.GUILD_AUTOMOD_ACTIONS_QUARANTINE_USER,
  },
  t.GUILD_AUTOMOD_UNKNOWN,
);

const AUTOMOD_FORMATS: Formats = {
  actions: (actions, data) => {
    return (actions as { type: number }[]).map(({ type }) => actionType(type, data)).join(', ');
  },

  event_type: named(
    {
      [AutoModerationRuleEventType.MessageSend]: t.GUILD_AUTOMOD_EVENT_TYPE_MESSAGE_SEND,
      [AutoModerationRuleEventType.MemberUpdate]: t.GUILD_AUTOMOD_EVENT_TYPE_GUILD_MEMBER_JOIN_OR_UPDATE,
    },
    t.GUILD_AUTOMOD_UNKNOWN,
  ),

  trigger_type: named(
    {
      [AutoModerationRuleTriggerType.Keyword]: t.GUILD_AUTOMOD_KEYWORD_FILTER_NAME,
      [AutoModerationRuleTriggerType.Spam]: t.GUILD_AUTOMOD_ML_SPAM_FILTER_NAME,
      [AutoModerationRuleTriggerType.KeywordPreset]: t.GUILD_AUTOMOD_DEFAULT_KEYWORD_LIST_FILTER_NAME,
      [AutoModerationRuleTriggerType.MentionSpam]: t.GUILD_AUTOMOD_MENTION_SPAM_FILTER_NAME,
      [AutoModerationRuleTriggerType.MemberProfile]: t.GUILD_AUTOMOD_USER_PROFILE_FILTER_NAME,
    },
    t.GUILD_AUTOMOD_UNKNOWN,
  ),

  trigger_metadata: (value) => {
    const { keyword_filter: keywords } = value as { keyword_filter?: string[] };

    return keywords
      ? intl.formatToMarkdownString(t.GUILD_SETTINGS_AUDIT_LOG_AUTOMOD_RULE_TRIGGER_METADATA_KEYWORDS_UPDATE, {
          newValue: inQuotes(keywords),
        })
      : JSON.stringify(value);
  },

  exempt_channels: listed((_, id) => findChannelName(id)),
  exempt_roles: listed(findRoleName),
  $add_keyword_filter: inQuotes,
  $remove_keyword_filter: inQuotes,
  $add_regex_patterns: inQuotes,
  $remove_regex_patterns: inQuotes,
  $add_allow_list: inQuotes,
  $remove_allow_list: inQuotes,
};

const getFormat = ({ target }: AuditEntry, key: string) => {
  if (target === 'autoModerationRule') {
    return AUTOMOD_FORMATS[key];
  }

  return key === 'type' && target === 'channel' ? channelType : FORMATS[key];
};

/** What a sentence says for a value. Numbers stay numbers, for plurals. */
export const formatValue = (entry: AuditEntry, key: string, value: unknown, data: AuditData): string | number => {
  if (value === null || value === undefined) {
    return '';
  }

  const text = getFormat(entry, key)?.(value, data) ?? value;

  if (typeof text === 'number' || typeof text === 'string') {
    return text;
  }

  return typeof text === 'object' ? JSON.stringify(text) : String(text as boolean);
};
