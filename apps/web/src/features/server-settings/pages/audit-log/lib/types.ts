import type { APIAuditLogOptions } from 'discord-api-types/v10';
import type { AnyMessage } from '@discord/i18n';
import type { AuditKind } from './auditActions';

/** What an entry is about. It decides the icon and what the changes say. */
export type AuditTarget =
  | 'guild'
  | 'guildProfile'
  | 'guildMemberVerification'
  | 'channel'
  | 'channelOverwrite'
  | 'thread'
  | 'voiceChannelStatus'
  | 'stageInstance'
  | 'user'
  | 'role'
  | 'invite'
  | 'onboardingPrompt'
  | 'guildOnboarding'
  | 'homeSettings'
  | 'emoji'
  | 'sticker'
  | 'guildSoundboard'
  | 'webhook'
  | 'integration'
  | 'applicationCommand'
  | 'autoModerationRule'
  | 'guildScheduledEvent'
  | 'guildScheduledEventException';

/** The server sends every kind of value, by `key`. */
export interface AuditChange {
  key: string;
  oldValue?: unknown;
  newValue?: unknown;
}

/** The ones that discord-api-types doesn't have are at the end. */
export type AuditOptions = Partial<APIAuditLogOptions> & {
  status?: string;
  member_id?: string;
  unique_count?: string;
  unique_overflow?: string;
  event_exception_id?: string;
};

/** One or more entries of the server, when someone did the same thing again and again. */
export interface AuditEntry {
  id: string;
  action: number;
  kind: AuditKind;
  target: AuditTarget;
  targetId: string | null;

  /** Who did it. */
  userId: string | null;

  changes: AuditChange[];
  options: AuditOptions;

  /** When the first and the last of them happened. */
  start: number;

  end: number;
}

/** A message with any values in it. `AuditTitle` and `AuditChangeLine` know all of them. */
export type AuditMessage = AnyMessage;
