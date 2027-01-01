import { AuditLogEvent } from 'discord-api-types/v10';
import { t } from '@discord/i18n';
import type { AuditEntry, AuditTarget } from '@/features/server-settings/pages/audit-log/lib/types';
import { autoModerationRuleChanges, integrationChanges, webhookChanges } from './automationChanges';
import { channelChanges, stageInstanceChanges, threadChanges, voiceChannelStatusChanges } from './channelChanges';
import { guildScheduledEventChanges, guildScheduledEventExceptionChanges } from './eventChanges';
import { emojiChanges, guildSoundboardChanges, stickerChanges } from './expressionChanges';
import { guildChanges, guildMemberVerificationChanges, guildProfileChanges } from './guildChanges';
import { inviteChanges, roleChanges, userChanges } from './memberChanges';
import { guildOnboardingChanges, homeSettingsChanges, onboardingPromptChanges } from './onboardingChanges';
import { always, type ChangeMessages, type ChangeRule } from './rules';

const CHANGES: Partial<Record<AuditTarget, ChangeMessages>> = {
  guild: guildChanges,
  guildProfile: guildProfileChanges,
  guildMemberVerification: guildMemberVerificationChanges,
  channel: channelChanges,
  channelOverwrite: channelChanges,
  thread: threadChanges,
  voiceChannelStatus: voiceChannelStatusChanges,
  stageInstance: stageInstanceChanges,
  user: userChanges,
  role: roleChanges,
  invite: inviteChanges,
  onboardingPrompt: onboardingPromptChanges,
  guildOnboarding: guildOnboardingChanges,
  homeSettings: homeSettingsChanges,
  emoji: emojiChanges,
  sticker: stickerChanges,
  guildSoundboard: guildSoundboardChanges,
  webhook: webhookChanges,
  integration: integrationChanges,
  autoModerationRule: autoModerationRuleChanges,
  guildScheduledEvent: guildScheduledEventChanges,
  guildScheduledEventException: guildScheduledEventExceptionChanges,
};

/** These changes only repeat what the title says. */
const HIDDEN: Partial<Record<AuditTarget, string[]>> = {
  channel: ['id', 'permission_overwrites'],
  channelOverwrite: ['type', 'id', 'permission_overwrites'],
  invite: ['inviter_id', 'uses'],
  webhook: ['type', 'application_id'],
  integration: ['type', 'name'],
  thread: ['id', 'type'],
  sticker: ['id', 'type', 'asset', 'format_type', 'available', 'guild_id'],
  guildOnboarding: ['prompts'],
  guildSoundboard: ['id', 'sound_id'],
};

const reason = always(t.GUILD_SETTINGS_AUDIT_LOG_COMMON_REASON);

/** Each change is about the permission of someone, somewhere. */
const commandPermission: ChangeRule = ({ newValue }) => {
  if (!newValue) {
    return t.GUILD_SETTINGS_AUDIT_LOG_COMMAND_PERMISSION_REMOVED;
  }

  return (newValue as { permission: boolean }).permission
    ? t.GUILD_SETTINGS_AUDIT_LOG_COMMAND_PERMISSION_GRANTED
    : t.GUILD_SETTINGS_AUDIT_LOG_COMMAND_PERMISSION_DENIED;
};

export const getChangeRule = ({ target }: AuditEntry, key: string): ChangeRule | undefined => {
  if (key === 'reason') {
    return reason;
  }

  return target === 'applicationCommand' ? commandPermission : CHANGES[target]?.[key];
};

/** Kicks, bans and prunes are deletions that still have something to say. */
const DETAILED_DELETIONS: ReadonlySet<number> = new Set([
  AuditLogEvent.MemberBanAdd,
  AuditLogEvent.MemberKick,
  AuditLogEvent.MemberPrune,
]);

/** Of what's deleted, only the reason shows. */
export const isChangeShown = ({ action, kind, target }: AuditEntry, key: string) => {
  if (kind === 'delete' && !DETAILED_DELETIONS.has(action)) {
    return key === 'reason';
  }

  return !HIDDEN[target]?.includes(key);
};
