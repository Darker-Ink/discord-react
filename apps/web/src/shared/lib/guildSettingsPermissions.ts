import { Permissions } from '@discord-react/core';

/** Each of them has a page in the server's settings, so any of them opens it. */
export const GUILD_SETTINGS_PERMISSIONS = [
  Permissions.ManageGuild,
  Permissions.ManageRoles,
  Permissions.ManageWebhooks,
  Permissions.ManageGuildExpressions,
  Permissions.CreateGuildExpressions,
  Permissions.ViewAuditLog,
  Permissions.ViewGuildInsights,
  Permissions.KickMembers,
  Permissions.BanMembers,
];
