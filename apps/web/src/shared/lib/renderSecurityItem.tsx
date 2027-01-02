import { getIncidents, GuildFeature, hasGuildFeature, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { LockIcon, LockUnlockedIcon, MenuItem } from 'discord-mana';
import { openSecurityActions } from '@/features/guilds';
import { MODERATOR_PERMISSIONS } from '@/features/members/lib/membersPage';

interface SecurityItemOptions {
  hasIcon?: boolean;
}

/** The menu item that pauses invites and direct messages. Menus read their children, so it's no component. */
export const renderSecurityItem = (
  guild: Guild,
  canAny: (...permissions: bigint[]) => boolean,
  { hasIcon = false }: SecurityItemOptions = {},
) => {
  if (!hasGuildFeature(guild, GuildFeature.Community) || !canAny(...MODERATOR_PERMISSIONS)) {
    return null;
  }

  const incidents = getIncidents(guild);
  const isPaused = Boolean(incidents?.dmsPausedUntil ?? incidents?.invitesPausedUntil);

  return (
    <MenuItem
      key="security-actions"
      id="security-actions"
      label={intl.string(
        isPaused ? t.GUILD_SERVER_LOCKDOWN_CONTEXT_MENU_UNLOCK : t.GUILD_SERVER_LOCKDOWN_CONTEXT_MENU_LOCK,
      )}
      color="danger"
      icon={hasIcon ? (isPaused ? LockUnlockedIcon : LockIcon) : undefined}
      action={() => openSecurityActions(guild)}
    />
  );
};
