import { AuditLogEvent } from 'discord-api-types/v10';
import { t, type PlainMessage } from '@discord/i18n';
import type { AuditEntry, AuditMessage, AuditTarget } from './types';
import {
  getChannelCreateTitle,
  getDisconnectTitle,
  getFlagTitle,
  getMoveTitle,
  getStageEndTitle,
  getThreadCreateTitle,
} from './auditTitles';

/** Not in discord-api-types yet. */
export const AuditAction = {
  GuildScheduledEventExceptionCreate: 200,
  GuildScheduledEventExceptionUpdate: 201,
  GuildScheduledEventExceptionDelete: 202,
  GuildMemberVerificationUpdate: 210,
  GuildProfileUpdate: 211,
  GuildMigratePinPermission: 212,
  GuildMigrateBypassSlowmodePermission: 213,
} as const;

/** Whether something was made, changed or taken away. It's the color of the entry. */
export type AuditKind = 'create' | 'update' | 'delete';

interface AuditActionInfo {
  target: AuditTarget;
  kind: AuditKind;
  title?: AuditMessage;

  /** For what reads differently from entry to entry. */
  getTitle?: (entry: AuditEntry) => AuditMessage;
}

/** What the log can have. Others that Discord adds later don't show. */
export const AUDIT_ACTIONS: Partial<Record<number, AuditActionInfo>> = {
  [AuditLogEvent.GuildUpdate]: { target: 'guild', kind: 'update', title: t.GUILD_SETTINGS_AUDIT_LOG_GUILD_UPDATE },
  [AuditLogEvent.ChannelCreate]: { target: 'channel', kind: 'create', getTitle: getChannelCreateTitle },
  [AuditLogEvent.ChannelUpdate]: {
    target: 'channel',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_CHANNEL_UPDATE,
  },
  [AuditLogEvent.ChannelDelete]: {
    target: 'channel',
    kind: 'delete',
    title: t.GUILD_SETTINGS_AUDIT_LOG_CHANNEL_DELETE,
  },
  [AuditLogEvent.ChannelOverwriteCreate]: {
    target: 'channelOverwrite',
    kind: 'create',
    title: t.GUILD_SETTINGS_AUDIT_LOG_CHANNEL_OVERWRITE_CREATE,
  },
  [AuditLogEvent.ChannelOverwriteUpdate]: {
    target: 'channelOverwrite',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_CHANNEL_OVERWRITE_UPDATE,
  },
  [AuditLogEvent.ChannelOverwriteDelete]: {
    target: 'channelOverwrite',
    kind: 'delete',
    title: t.GUILD_SETTINGS_AUDIT_LOG_CHANNEL_OVERWRITE_DELETE,
  },
  [AuditLogEvent.ChannelPositionUpdate]: {
    target: 'channel',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_CHANNEL_POSITION_UPDATE,
  },
  [AuditLogEvent.MemberKick]: { target: 'user', kind: 'delete', title: t.GUILD_SETTINGS_AUDIT_LOG_MEMBER_KICK },
  [AuditLogEvent.MemberPrune]: { target: 'user', kind: 'delete', title: t.GUILD_SETTINGS_AUDIT_LOG_MEMBER_PRUNE },
  [AuditLogEvent.MemberBanAdd]: { target: 'user', kind: 'delete', title: t.GUILD_SETTINGS_AUDIT_LOG_MEMBER_BAN_ADD },
  [AuditLogEvent.MemberBanRemove]: {
    target: 'user',
    kind: 'create',
    title: t.GUILD_SETTINGS_AUDIT_LOG_MEMBER_BAN_REMOVE,
  },
  [AuditLogEvent.MemberUpdate]: { target: 'user', kind: 'update', title: t.GUILD_SETTINGS_AUDIT_LOG_MEMBER_UPDATE },
  [AuditLogEvent.MemberRoleUpdate]: {
    target: 'user',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_MEMBER_ROLE_UPDATE,
  },
  [AuditLogEvent.MemberMove]: { target: 'user', kind: 'update', getTitle: getMoveTitle },
  [AuditLogEvent.MemberDisconnect]: { target: 'user', kind: 'delete', getTitle: getDisconnectTitle },
  [AuditLogEvent.BotAdd]: { target: 'user', kind: 'create', title: t.GUILD_SETTINGS_AUDIT_LOG_BOT_ADD },
  [AuditLogEvent.RoleCreate]: { target: 'role', kind: 'create', title: t.GUILD_SETTINGS_AUDIT_LOG_ROLE_CREATE },
  [AuditLogEvent.RoleUpdate]: { target: 'role', kind: 'update', title: t.GUILD_SETTINGS_AUDIT_LOG_ROLE_UPDATE },
  [AuditLogEvent.RoleDelete]: { target: 'role', kind: 'delete', title: t.GUILD_SETTINGS_AUDIT_LOG_ROLE_DELETE },
  [AuditLogEvent.RolePositionUpdate]: {
    target: 'role',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_ROLE_POSITION_UPDATE,
  },
  [AuditLogEvent.InviteCreate]: { target: 'invite', kind: 'create', title: t.GUILD_SETTINGS_AUDIT_LOG_INVITE_CREATE },
  [AuditLogEvent.InviteUpdate]: { target: 'invite', kind: 'update', title: t.GUILD_SETTINGS_AUDIT_LOG_INVITE_UPDATE },
  [AuditLogEvent.InviteDelete]: { target: 'invite', kind: 'delete', title: t.GUILD_SETTINGS_AUDIT_LOG_INVITE_DELETE },
  [AuditLogEvent.WebhookCreate]: {
    target: 'webhook',
    kind: 'create',
    title: t.GUILD_SETTINGS_AUDIT_LOG_WEBHOOK_CREATE,
  },
  [AuditLogEvent.WebhookUpdate]: {
    target: 'webhook',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_WEBHOOK_UPDATE,
  },
  [AuditLogEvent.WebhookDelete]: {
    target: 'webhook',
    kind: 'delete',
    title: t.GUILD_SETTINGS_AUDIT_LOG_WEBHOOK_DELETE,
  },
  [AuditLogEvent.EmojiCreate]: { target: 'emoji', kind: 'create', title: t.GUILD_SETTINGS_AUDIT_LOG_EMOJI_CREATE },
  [AuditLogEvent.EmojiUpdate]: { target: 'emoji', kind: 'update', title: t.GUILD_SETTINGS_AUDIT_LOG_EMOJI_UPDATE },
  [AuditLogEvent.EmojiDelete]: { target: 'emoji', kind: 'delete', title: t.GUILD_SETTINGS_AUDIT_LOG_EMOJI_DELETE },
  [AuditLogEvent.MessageDelete]: { target: 'user', kind: 'delete', title: t.GUILD_SETTINGS_AUDIT_LOG_MESSAGE_DELETE },
  [AuditLogEvent.MessageBulkDelete]: {
    target: 'channel',
    kind: 'delete',
    title: t.GUILD_SETTINGS_AUDIT_LOG_MESSAGE_BULK_DELETE,
  },
  [AuditLogEvent.MessagePin]: { target: 'user', kind: 'create', title: t.GUILD_SETTINGS_AUDIT_LOG_MESSAGE_PIN },
  [AuditLogEvent.MessageUnpin]: { target: 'user', kind: 'delete', title: t.GUILD_SETTINGS_AUDIT_LOG_MESSAGE_UNPIN },
  [AuditLogEvent.IntegrationCreate]: {
    target: 'integration',
    kind: 'create',
    title: t.GUILD_SETTINGS_AUDIT_LOG_INTEGRATION_CREATE,
  },
  [AuditLogEvent.IntegrationUpdate]: {
    target: 'integration',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_INTEGRATION_UPDATE,
  },
  [AuditLogEvent.IntegrationDelete]: {
    target: 'integration',
    kind: 'delete',
    title: t.GUILD_SETTINGS_AUDIT_LOG_INTEGRATION_DELETE,
  },
  [AuditLogEvent.StageInstanceCreate]: {
    target: 'stageInstance',
    kind: 'create',
    title: t.GUILD_SETTINGS_AUDIT_LOG_STAGE_INSTANCE_CREATE,
  },
  [AuditLogEvent.StageInstanceUpdate]: {
    target: 'stageInstance',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_STAGE_INSTANCE_UPDATE,
  },
  [AuditLogEvent.StageInstanceDelete]: { target: 'stageInstance', kind: 'delete', getTitle: getStageEndTitle },
  [AuditLogEvent.StickerCreate]: {
    target: 'sticker',
    kind: 'create',
    title: t.GUILD_SETTINGS_AUDIT_LOG_STICKER_CREATE,
  },
  [AuditLogEvent.StickerUpdate]: {
    target: 'sticker',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_STICKER_UPDATE,
  },
  [AuditLogEvent.StickerDelete]: {
    target: 'sticker',
    kind: 'delete',
    title: t.GUILD_SETTINGS_AUDIT_LOG_STICKER_DELETE,
  },
  [AuditLogEvent.GuildScheduledEventCreate]: {
    target: 'guildScheduledEvent',
    kind: 'create',
    title: t.GUILD_SETTINGS_AUDIT_LOG_SCHEDULED_EVENT_CREATE,
  },
  [AuditLogEvent.GuildScheduledEventUpdate]: {
    target: 'guildScheduledEvent',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_SCHEDULED_EVENT_UPDATE,
  },
  [AuditLogEvent.GuildScheduledEventDelete]: {
    target: 'guildScheduledEvent',
    kind: 'delete',
    title: t.GUILD_SETTINGS_AUDIT_LOG_SCHEDULED_EVENT_DELETE,
  },
  [AuditLogEvent.ThreadCreate]: { target: 'thread', kind: 'create', getTitle: getThreadCreateTitle },
  [AuditLogEvent.ThreadUpdate]: { target: 'thread', kind: 'update', title: t.GUILD_SETTINGS_AUDIT_LOG_THREAD_UPDATE },
  [AuditLogEvent.ThreadDelete]: { target: 'thread', kind: 'delete', title: t.GUILD_SETTINGS_AUDIT_LOG_THREAD_DELETE },
  [AuditLogEvent.ApplicationCommandPermissionUpdate]: {
    target: 'applicationCommand',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_COMMAND_PERMISSION_UPDATE,
  },
  [AuditLogEvent.SoundboardSoundCreate]: {
    target: 'guildSoundboard',
    kind: 'create',
    title: t.GUILD_SETTINGS_AUDIT_LOG_GUILD_SOUNDBOARD_SOUND_CREATED,
  },
  [AuditLogEvent.SoundboardSoundUpdate]: {
    target: 'guildSoundboard',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_GUILD_SOUNDBOARD_SOUND_UPDATED,
  },
  [AuditLogEvent.SoundboardSoundDelete]: {
    target: 'guildSoundboard',
    kind: 'delete',
    title: t.GUILD_SETTINGS_AUDIT_LOG_GUILD_SOUNDBOARD_SOUND_DELETED,
  },
  [AuditLogEvent.AutoModerationRuleCreate]: {
    target: 'autoModerationRule',
    kind: 'create',
    title: t.GUILD_SETTINGS_AUDIT_LOG_AUTOMOD_RULE_CREATE,
  },
  [AuditLogEvent.AutoModerationRuleUpdate]: {
    target: 'autoModerationRule',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_AUTOMOD_RULE_UPDATE,
  },
  [AuditLogEvent.AutoModerationRuleDelete]: {
    target: 'autoModerationRule',
    kind: 'delete',
    title: t.GUILD_SETTINGS_AUDIT_LOG_AUTOMOD_RULE_DELETE,
  },
  [AuditLogEvent.AutoModerationBlockMessage]: {
    target: 'user',
    kind: 'delete',
    title: t.GUILD_SETTINGS_AUDIT_LOG_AUTO_MODERATION_BLOCK_MESSAGE,
  },
  [AuditLogEvent.AutoModerationFlagToChannel]: { target: 'user', kind: 'update', getTitle: getFlagTitle },
  [AuditLogEvent.AutoModerationUserCommunicationDisabled]: {
    target: 'user',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_AUTO_MODERATION_USER_COMMUNICATION_DISABLED_MESSAGE,
  },
  [AuditLogEvent.AutoModerationQuarantineUser]: {
    target: 'user',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_AUTO_MODERATION_QUARANTINE_USER,
  },
  [AuditLogEvent.OnboardingPromptCreate]: {
    target: 'onboardingPrompt',
    kind: 'create',
    title: t.GUILD_SETTINGS_AUDIT_LOG_ROLE_PROMPT_CREATE,
  },
  [AuditLogEvent.OnboardingPromptUpdate]: {
    target: 'onboardingPrompt',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_ROLE_PROMPT_UPDATE,
  },
  [AuditLogEvent.OnboardingPromptDelete]: {
    target: 'onboardingPrompt',
    kind: 'delete',
    title: t.GUILD_SETTINGS_AUDIT_LOG_ROLE_PROMPT_DELETE,
  },
  [AuditLogEvent.OnboardingCreate]: {
    target: 'guildOnboarding',
    kind: 'create',
    title: t.GUILD_SETTINGS_AUDIT_LOG_ONBOARDING_CREATE,
  },
  [AuditLogEvent.OnboardingUpdate]: {
    target: 'guildOnboarding',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_ONBOARDING_UPDATE,
  },
  [AuditLogEvent.HomeSettingsCreate]: {
    target: 'homeSettings',
    kind: 'create',
    title: t.GUILD_SETTINGS_AUDIT_LOG_HOME_SETTINGS_CREATE,
  },
  [AuditLogEvent.HomeSettingsUpdate]: {
    target: 'homeSettings',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_HOME_SETTINGS_UPDATE,
  },
  [AuditLogEvent.VoiceChannelStatusCreate]: {
    target: 'voiceChannelStatus',
    kind: 'create',
    title: t.GUILD_SETTINGS_AUDIT_LOG_VOICE_CHANNEL_STATUS_CREATED,
  },
  [AuditLogEvent.VoiceChannelStatusDelete]: {
    target: 'voiceChannelStatus',
    kind: 'delete',
    title: t.GUILD_SETTINGS_AUDIT_LOG_VOICE_CHANNEL_STATUS_DELETED,
  },
  [AuditAction.GuildScheduledEventExceptionCreate]: {
    target: 'guildScheduledEventException',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_SCHEDULED_EVENT_RECURRENCE_UPDATE,
  },
  [AuditAction.GuildScheduledEventExceptionUpdate]: {
    target: 'guildScheduledEventException',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_SCHEDULED_EVENT_RECURRENCE_UPDATE,
  },
  [AuditAction.GuildScheduledEventExceptionDelete]: {
    target: 'guildScheduledEventException',
    kind: 'delete',
    title: t.GUILD_SETTINGS_AUDIT_LOG_SCHEDULED_EVENT_RECURRENCE_DELETE,
  },
  [AuditAction.GuildMemberVerificationUpdate]: {
    target: 'guildMemberVerification',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_MEMBER_VERIFICATION_UPDATE,
  },
  [AuditAction.GuildProfileUpdate]: {
    target: 'guildProfile',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_GUILD_PROFILE_UPDATE,
  },
  [AuditAction.GuildMigratePinPermission]: {
    target: 'guild',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_MIGRATE_PIN_PERMISSION,
  },
  [AuditAction.GuildMigrateBypassSlowmodePermission]: {
    target: 'guild',
    kind: 'update',
    title: t.GUILD_SETTINGS_AUDIT_LOG_MIGRATE_BYPASS_SLOWMODE_PERMISSION,
  },
};

/** What the log can be filtered by, in order. */
export const AUDIT_FILTERS: { action: number; label: PlainMessage }[] = [
  { action: AuditLogEvent.GuildUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_GUILD_UPDATE },
  { action: AuditLogEvent.ChannelCreate, label: t.GUILD_SETTINGS_ACTION_FILTER_CHANNEL_CREATE },
  { action: AuditLogEvent.ChannelUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_CHANNEL_UPDATE },
  { action: AuditLogEvent.ChannelDelete, label: t.GUILD_SETTINGS_ACTION_FILTER_CHANNEL_DELETE },
  { action: AuditLogEvent.ChannelOverwriteCreate, label: t.GUILD_SETTINGS_ACTION_FILTER_CHANNEL_OVERWRITE_CREATE },
  { action: AuditLogEvent.ChannelOverwriteUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_CHANNEL_OVERWRITE_UPDATE },
  { action: AuditLogEvent.ChannelOverwriteDelete, label: t.GUILD_SETTINGS_ACTION_FILTER_CHANNEL_OVERWRITE_DELETE },
  { action: AuditLogEvent.ChannelPositionUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_CHANNEL_POSITION_UPDATE },
  { action: AuditLogEvent.MemberKick, label: t.GUILD_SETTINGS_ACTION_FILTER_MEMBER_KICK },
  { action: AuditLogEvent.MemberPrune, label: t.GUILD_SETTINGS_ACTION_FILTER_MEMBER_PRUNE },
  { action: AuditLogEvent.MemberBanAdd, label: t.GUILD_SETTINGS_ACTION_FILTER_MEMBER_BAN_ADD },
  { action: AuditLogEvent.MemberBanRemove, label: t.GUILD_SETTINGS_ACTION_FILTER_MEMBER_BAN_REMOVE },
  { action: AuditLogEvent.MemberUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_MEMBER_UPDATE },
  { action: AuditLogEvent.MemberRoleUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_MEMBER_ROLE_UPDATE },
  { action: AuditLogEvent.MemberMove, label: t.GUILD_SETTINGS_ACTION_FILTER_MEMBER_MOVE },
  { action: AuditLogEvent.MemberDisconnect, label: t.GUILD_SETTINGS_ACTION_FILTER_MEMBER_DISCONNECT },
  { action: AuditLogEvent.BotAdd, label: t.GUILD_SETTINGS_ACTION_FILTER_BOT_ADD },
  { action: AuditLogEvent.ThreadCreate, label: t.GUILD_SETTINGS_ACTION_FILTER_THREAD_CREATE },
  { action: AuditLogEvent.ThreadUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_THREAD_UPDATE },
  { action: AuditLogEvent.ThreadDelete, label: t.GUILD_SETTINGS_ACTION_FILTER_THREAD_DELETE },
  { action: AuditLogEvent.RoleCreate, label: t.GUILD_SETTINGS_ACTION_FILTER_ROLE_CREATE },
  { action: AuditLogEvent.RoleUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_ROLE_UPDATE },
  { action: AuditLogEvent.RoleDelete, label: t.GUILD_SETTINGS_ACTION_FILTER_ROLE_DELETE },
  { action: AuditLogEvent.RolePositionUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_ROLE_POSITION_UPDATE },
  { action: AuditLogEvent.OnboardingPromptCreate, label: t.GUILD_SETTINGS_ACTION_FILTER_ONBOARDING_PROMPT_CREATE },
  { action: AuditLogEvent.OnboardingPromptUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_ONBOARDING_PROMPT_UPDATE },
  { action: AuditLogEvent.OnboardingPromptDelete, label: t.GUILD_SETTINGS_ACTION_FILTER_ONBOARDING_PROMPT_DELETE },
  { action: AuditLogEvent.OnboardingCreate, label: t.GUILD_SETTINGS_ACTION_FILTER_ONBOARDING_CREATE },
  { action: AuditLogEvent.OnboardingUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_ONBOARDING_UPDATE },
  { action: AuditLogEvent.HomeSettingsCreate, label: t.GUILD_SETTINGS_ACTION_FILTER_HOME_SETTINGS_CREATE },
  { action: AuditLogEvent.HomeSettingsUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_HOME_SETTINGS_UPDATE },
  { action: AuditLogEvent.InviteCreate, label: t.GUILD_SETTINGS_ACTION_FILTER_INVITE_CREATE },
  { action: AuditLogEvent.InviteUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_INVITE_UPDATE },
  { action: AuditLogEvent.InviteDelete, label: t.GUILD_SETTINGS_ACTION_FILTER_INVITE_DELETE },
  { action: AuditLogEvent.WebhookCreate, label: t.GUILD_SETTINGS_ACTION_FILTER_WEBHOOK_CREATE },
  { action: AuditLogEvent.WebhookUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_WEBHOOK_UPDATE },
  { action: AuditLogEvent.WebhookDelete, label: t.GUILD_SETTINGS_ACTION_FILTER_WEBHOOK_DELETE },
  { action: AuditLogEvent.EmojiCreate, label: t.GUILD_SETTINGS_ACTION_FILTER_EMOJI_CREATE },
  { action: AuditLogEvent.EmojiUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_EMOJI_UPDATE },
  { action: AuditLogEvent.EmojiDelete, label: t.GUILD_SETTINGS_ACTION_FILTER_EMOJI_DELETE },
  { action: AuditLogEvent.MessageDelete, label: t.GUILD_SETTINGS_ACTION_FILTER_MESSAGE_DELETE },
  { action: AuditLogEvent.MessageBulkDelete, label: t.GUILD_SETTINGS_ACTION_FILTER_MESSAGE_BULK_DELETE },
  { action: AuditLogEvent.MessagePin, label: t.GUILD_SETTINGS_ACTION_FILTER_MESSAGE_PIN },
  { action: AuditLogEvent.MessageUnpin, label: t.GUILD_SETTINGS_ACTION_FILTER_MESSAGE_UNPIN },
  { action: AuditLogEvent.IntegrationCreate, label: t.GUILD_SETTINGS_ACTION_FILTER_INTEGRATION_CREATE },
  { action: AuditLogEvent.IntegrationUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_INTEGRATION_UPDATE },
  { action: AuditLogEvent.IntegrationDelete, label: t.GUILD_SETTINGS_ACTION_FILTER_INTEGRATION_DELETE },
  { action: AuditLogEvent.StickerCreate, label: t.GUILD_SETTINGS_ACTION_FILTER_STICKER_CREATE },
  { action: AuditLogEvent.StickerUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_STICKER_UPDATE },
  { action: AuditLogEvent.StickerDelete, label: t.GUILD_SETTINGS_ACTION_FILTER_STICKER_DELETE },
  { action: AuditLogEvent.StageInstanceCreate, label: t.GUILD_SETTINGS_ACTION_FILTER_STAGE_INSTANCE_CREATE },
  { action: AuditLogEvent.StageInstanceUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_STAGE_INSTANCE_UPDATE },
  { action: AuditLogEvent.StageInstanceDelete, label: t.GUILD_SETTINGS_ACTION_FILTER_STAGE_INSTANCE_DELETE },
  {
    action: AuditLogEvent.GuildScheduledEventCreate,
    label: t.GUILD_SETTINGS_ACTION_FILTER_GUILD_SCHEDULED_EVENT_CREATE,
  },
  {
    action: AuditLogEvent.GuildScheduledEventUpdate,
    label: t.GUILD_SETTINGS_ACTION_FILTER_GUILD_SCHEDULED_EVENT_UPDATE,
  },
  {
    action: AuditLogEvent.GuildScheduledEventDelete,
    label: t.GUILD_SETTINGS_ACTION_FILTER_GUILD_SCHEDULED_EVENT_DELETE,
  },
  {
    action: AuditLogEvent.ApplicationCommandPermissionUpdate,
    label: t.GUILD_SETTINGS_ACTION_FILTER_APPLICATION_COMMAND_PERMISSION_UPDATE,
  },
  {
    action: AuditLogEvent.AutoModerationBlockMessage,
    label: t.GUILD_SETTINGS_ACTION_FILTER_AUTO_MODERATION_BLOCK_MESSAGE,
  },
  { action: AuditLogEvent.AutoModerationRuleCreate, label: t.GUILD_SETTINGS_ACTION_FILTER_AUTOMOD_RULE_CREATE },
  { action: AuditLogEvent.AutoModerationRuleUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_AUTO_MODERATION_RULE_UPDATE },
  { action: AuditLogEvent.AutoModerationRuleDelete, label: t.GUILD_SETTINGS_ACTION_FILTER_AUTO_MODERATION_RULE_DELETE },
  { action: AuditLogEvent.SoundboardSoundCreate, label: t.GUILD_SETTINGS_ACTION_FILTER_SOUNDBOARD_SOUND_CREATE },
  { action: AuditLogEvent.SoundboardSoundUpdate, label: t.GUILD_SETTINGS_ACTION_FILTER_SOUNDBOARD_SOUND_UPDATE },
  { action: AuditLogEvent.SoundboardSoundDelete, label: t.GUILD_SETTINGS_ACTION_FILTER_SOUNDBOARD_SOUND_DELETE },
  { action: AuditLogEvent.VoiceChannelStatusCreate, label: t.GUILD_SETTINGS_ACTION_FILTER_VOICE_CHANNEL_STATUS_CREATE },
  { action: AuditLogEvent.VoiceChannelStatusDelete, label: t.GUILD_SETTINGS_ACTION_FILTER_VOICE_CHANNEL_STATUS_DELETE },
];
