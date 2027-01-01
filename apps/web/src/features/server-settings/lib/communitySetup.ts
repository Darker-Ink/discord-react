import {
  GuildDefaultMessageNotifications,
  GuildExplicitContentFilter,
  GuildVerificationLevel,
  type APIGuild,
} from 'discord-api-types/v10';
import type { Role } from '@discord/core';
import { client } from '@/shared/lib/client';
import { toRoleValues } from '@/features/server-settings/pages/roles/lib/rolesDraft';
import { toRoleBody } from '@/features/server-settings/pages/roles/lib/saveRoles';
import { hasRiskyPermissions, removeRiskyPermissions } from './riskyPermissions';

export type CommunityGuild = Pick<
  APIGuild,
  | 'id'
  | 'features'
  | 'verification_level'
  | 'explicit_content_filter'
  | 'default_message_notifications'
  | 'public_updates_channel_id'
  | 'safety_alerts_channel_id'
>;

/** The id for a channel that Discord creates. */
export const CREATE_CHANNEL = '1';

export interface CommunityChannels {
  rulesChannelId: string | null;
  updatesChannelId: string | null;
}

/** What Discord requires of a community server and this one doesn't have yet. */
export const getMissingSettings = (guild: CommunityGuild, everyoneRole: Role) => ({
  verification: guild.verification_level === GuildVerificationLevel.None,
  contentFilter: guild.explicit_content_filter !== GuildExplicitContentFilter.AllMembers,
  notifications: guild.default_message_notifications !== GuildDefaultMessageNotifications.OnlyMentions,
  permissions: hasRiskyPermissions(everyoneRole.permissions),
});

export type MissingSettings = ReturnType<typeof getMissingSettings>;

/** The @everyone role has the id of its server. */
export const disableRiskyPermissions = (everyoneRole: Role) => {
  const permissions = removeRiskyPermissions(everyoneRole.permissions);

  return client.roles.update(
    everyoneRole.id,
    everyoneRole.id,
    toRoleBody({ ...toRoleValues(everyoneRole), permissions }),
  );
};

export const enableCommunity = async (
  guild: CommunityGuild,
  everyoneRole: Role,
  missing: MissingSettings,
  { rulesChannelId, updatesChannelId }: CommunityChannels,
) => {
  if (missing.permissions) {
    await disableRiskyPermissions(everyoneRole);
  }

  await client.guilds.update(guild.id, {
    features: [...guild.features, 'COMMUNITY' as APIGuild['features'][number]],
    rules_channel_id: rulesChannelId,
    public_updates_channel_id: updatesChannelId,
    ...(missing.verification && { verification_level: GuildVerificationLevel.Low }),
    ...(missing.contentFilter && { explicit_content_filter: GuildExplicitContentFilter.AllMembers }),
    ...(missing.notifications && { default_message_notifications: GuildDefaultMessageNotifications.OnlyMentions }),
  });
};
