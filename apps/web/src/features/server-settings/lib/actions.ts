import type {
  APIRole,
  GuildDefaultMessageNotifications,
  GuildExplicitContentFilter,
  GuildFeature,
  GuildVerificationLevel,
} from 'discord-api-types/v10';
import { request } from '@/shared/lib/request';
import { removeRiskyPermissions } from './riskyPermissions';

interface GuildChanges {
  features?: GuildFeature[];
  verification_level?: GuildVerificationLevel;
  default_message_notifications?: GuildDefaultMessageNotifications;
  explicit_content_filter?: GuildExplicitContentFilter;

  /** "1" creates a channel. */
  rules_channel_id?: string | null;

  public_updates_channel_id?: string | null;
}

export const updateGuild = (guildId: string, changes: GuildChanges) => {
  return request('PATCH', `/guilds/${guildId}`, { body: changes });
};

export const deleteGuild = (guildId: string) => request('POST', `/guilds/${guildId}/delete`);

/** The code is only needed for accounts without multi-factor authentication. */
export const transferOwnership = (guildId: string, userId: string, code: string | null = null) => {
  return request('PATCH', `/guilds/${guildId}`, { body: { owner_id: userId, code } });
};

/** Emails the code for transferring the server. */
export const sendOwnershipCode = (guildId: string) => request('PUT', `/guilds/${guildId}/pincode`);

/** The @everyone role has the id of its server. */
export const disableRiskyPermissions = (everyoneRole: Pick<APIRole, 'id' | 'permissions'>) => {
  return request('PATCH', `/guilds/${everyoneRole.id}/roles/${everyoneRole.id}`, {
    body: { permissions: removeRiskyPermissions(everyoneRole.permissions) },
  });
};

export const deleteTemplate = (guildId: string, code: string) => {
  return request('DELETE', `/guilds/${guildId}/templates/${code}`);
};

export const updateOnboardingMode = (guildId: string, isAdvanced: boolean) => {
  return request('PUT', `/guilds/${guildId}/onboarding`, { body: { mode: isAdvanced ? 1 : 0 } });
};
