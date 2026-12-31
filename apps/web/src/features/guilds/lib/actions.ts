import type { GuildVerificationLevel } from 'discord-api-types/v10';
import { request } from '@/shared/lib/request';
import type { ChannelNotificationSettings, GuildNotificationSettings } from './notificationSettings';
import type { VerificationForm } from './verificationForm';

export const leaveGuild = (guildId: string) => {
  return request('DELETE', `/users/@me/guilds/${guildId}`, { body: { lurking: false } });
};

type NotificationSettingsChange = Partial<Omit<GuildNotificationSettings, 'channel_overrides'>> & {
  channel_overrides?: Record<string, Partial<ChannelNotificationSettings>>;
};

export const updateNotificationSettings = (guildId: string, changes: NotificationSettingsChange) => {
  return request('PATCH', '/users/@me/guilds/settings', { body: { guilds: { [guildId]: changes } } });
};

interface SecurityActions {
  hours: number;
  pauseInvites: boolean;
  pauseDms: boolean;
}

/** Pauses invites and DMs for some hours. */
export const setSecurityActions = (guildId: string, { hours, pauseInvites, pauseDms }: SecurityActions) => {
  const end = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();

  return request('PUT', `/guilds/${guildId}/incident-actions`, {
    body: {
      invites_disabled_until: pauseInvites ? end : null,
      dms_disabled_until: pauseDms ? end : null,
      lockdown_duration_hours: pauseInvites || pauseDms ? hours : null,
    },
  });
};

/** Puts an alert for the moderators in the server's safety channel. */
export const reportRaid = (guildId: string) => request('POST', `/guilds/${guildId}/auto-moderation/report-raid`);

export type RaidOutcome = 'LEGITIMATE_ACTIVITY' | 'DM_SPAM' | 'JOIN_RAID' | 'OTHER';

export const resolveRaidAlert = (guildId: string, messageId: string, reason: RaidOutcome) => {
  return request('POST', `/guilds/${guildId}/auto-moderation/false-alarm`, {
    body: { alert_message_id: messageId, reason },
  });
};

/** Shows the server's tag next to the user's name everywhere. */
export const adoptTag = (guildId: string) => {
  return request('PUT', '/users/@me/clan', { body: { identity_guild_id: guildId, identity_enabled: true } });
};

export const submitVerificationForm = (guildId: string, { version, form_fields }: VerificationForm) => {
  return request('PUT', `/guilds/${guildId}/requests/@me`, { body: { version, form_fields } });
};

export const withdrawApplication = (guildId: string) => request('DELETE', `/guilds/${guildId}/requests/@me`);

/** Clears a rejected application, so that a new one can be sent. */
export const resetApplication = (guildId: string) => request('POST', `/guilds/${guildId}/requests/@me`);

export const rejectApplication = (guildId: string, requestId: string, reason?: string) => {
  return request('PATCH', `/guilds/${guildId}/requests/${requestId}`, {
    body: { action: 'REJECTED', rejection_reason: reason },
  });
};

export const resendVerificationEmail = () => request('POST', '/auth/verify/resend');

export const updateVerificationLevel = (guildId: string, level: GuildVerificationLevel) => {
  return request('PATCH', `/guilds/${guildId}`, { body: { verification_level: level } });
};
