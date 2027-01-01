import { AutoModerationRuleTriggerType, ChannelType } from 'discord-api-types/v10';
import { t } from '@discord/i18n';
import type { AuditEntry, AuditMessage } from './types';

const getType = ({ changes }: AuditEntry) => changes.find(({ key }) => key === 'type')?.newValue;

const CHANNEL_TITLES: Partial<Record<number, AuditMessage>> = {
  [ChannelType.GuildStageVoice]: t.GUILD_SETTINGS_AUDIT_LOG_CHANNEL_STAGE_CREATE,
  [ChannelType.GuildVoice]: t.GUILD_SETTINGS_AUDIT_LOG_CHANNEL_VOICE_CREATE,
  [ChannelType.GuildCategory]: t.GUILD_SETTINGS_AUDIT_LOG_CHANNEL_CATEGORY_CREATE,
  [ChannelType.GuildForum]: t.GUILD_SETTINGS_AUDIT_LOG_CHANNEL_FORUM_CREATE,
  [ChannelType.GuildMedia]: t.GUILD_SETTINGS_AUDIT_LOG_CHANNEL_MEDIA_CREATE,
  [ChannelType.GuildAnnouncement]: t.GUILD_SETTINGS_AUDIT_LOG_CHANNEL_ANNOUNCEMENT_CREATE,
};

export const getChannelCreateTitle = (entry: AuditEntry) => {
  return CHANNEL_TITLES[getType(entry) as number] ?? t.GUILD_SETTINGS_AUDIT_LOG_CHANNEL_TEXT_CREATE;
};

const THREAD_TITLES: Partial<Record<number, AuditMessage>> = {
  [ChannelType.PrivateThread]: t.GUILD_SETTINGS_AUDIT_LOG_PRIVATE_THREAD_CREATE,
  [ChannelType.AnnouncementThread]: t.GUILD_SETTINGS_AUDIT_LOG_ANNOUNCEMENT_THREAD_CREATE,
};

export const getThreadCreateTitle = (entry: AuditEntry) => {
  return THREAD_TITLES[getType(entry) as number] ?? t.GUILD_SETTINGS_AUDIT_LOG_THREAD_CREATE;
};

interface VoiceTitles {
  /** For when the server only says how often it was done. */
  plain: AuditMessage;

  one: AuditMessage;
  many: AuditMessage;
  tooMany: AuditMessage;
}

/** Moving and disconnecting people is counted, by how often and by how many people. */
const pickVoiceTitle = ({ options }: AuditEntry, { plain, one, many, tooMany }: VoiceTitles) => {
  const people = Number(options.unique_count ?? 0);

  if (!(people >= 1)) {
    return plain;
  }

  if (options.unique_overflow === '1') {
    return tooMany;
  }

  return people === 1 && options.member_id ? one : many;
};

export const getMoveTitle = (entry: AuditEntry) => {
  return pickVoiceTitle(entry, {
    plain: t.GUILD_SETTINGS_AUDIT_LOG_MEMBER_MOVE,
    one: t.GUILD_SETTINGS_AUDIT_LOG_MEMBER_MOVE_NAMED,
    many: t.GUILD_SETTINGS_AUDIT_LOG_MEMBER_MOVE_USERS,
    tooMany: t.GUILD_SETTINGS_AUDIT_LOG_MEMBER_MOVE_USERS_OVERFLOW,
  });
};

export const getDisconnectTitle = (entry: AuditEntry) => {
  return pickVoiceTitle(entry, {
    plain: t.GUILD_SETTINGS_AUDIT_LOG_MEMBER_DISCONNECT,
    one: t.GUILD_SETTINGS_AUDIT_LOG_MEMBER_DISCONNECT_NAMED,
    many: t.GUILD_SETTINGS_AUDIT_LOG_MEMBER_DISCONNECT_USERS,
    tooMany: t.GUILD_SETTINGS_AUDIT_LOG_MEMBER_DISCONNECT_USERS_OVERFLOW,
  });
};

/** Without a person, Discord ended it because nobody was there. */
export const getStageEndTitle = ({ userId }: AuditEntry) => {
  return userId
    ? t.GUILD_SETTINGS_AUDIT_LOG_STAGE_INSTANCE_DELETE
    : t.GUILD_SETTINGS_AUDIT_LOG_STAGE_INSTANCE_DELETE_NO_USER;
};

export const getFlagTitle = ({ options }: AuditEntry) => {
  return options.auto_moderation_rule_trigger_type === String(AutoModerationRuleTriggerType.MemberProfile)
    ? t.GUILD_SETTINGS_AUDIT_LOG_AUTO_MODERATION_FLAGGED_USER_PROFILE
    : t.GUILD_SETTINGS_AUDIT_LOG_AUTO_MODERATION_FLAG_TO_CHANNEL_MESSAGE;
};
