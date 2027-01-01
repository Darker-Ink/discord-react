import { GuildFeature, Permissions, type Guild } from '@discord-react/core';
import { intl, t, type PlainMessage } from '@discord-react/intl';
import { MenuItem, WindowLaunchIcon } from 'discord-mana';

const {
  BanMembers,
  CreateGuildExpressions,
  KickMembers,
  ManageGuild,
  ManageGuildExpressions,
  ManageNicknames,
  ManageRoles,
  ManageWebhooks,
  ModerateMembers,
  ViewAuditLog,
} = Permissions;

interface SettingsPage {
  id: string;
  label: PlainMessage;

  /** Any of them shows it. Without this, everyone who can open the settings sees it. */
  needs?: bigint[];
}

const EXPRESSIONS = [ManageGuildExpressions, CreateGuildExpressions];

const PAGES: SettingsPage[] = [
  { id: 'profile', label: t.GUILD_SETTINGS_PROFILE },
  { id: 'tag', label: t.GUILD_SETTINGS_TAG, needs: [ManageGuild] },
  { id: 'engagement', label: t.GUILD_SETTINGS_ENGAGEMENT },
  { id: 'emoji', label: t.EMOJI, needs: EXPRESSIONS },
  { id: 'stickers', label: t.GUILD_SETTINGS_STICKERS, needs: EXPRESSIONS },
  { id: 'soundboard', label: t.GUILD_SETTINGS_SOUNDBOARD, needs: EXPRESSIONS },
  {
    id: 'members',
    label: t.MEMBERS,
    needs: [ManageGuild, ManageRoles, ManageNicknames, BanMembers, KickMembers, ModerateMembers],
  },
  { id: 'roles', label: t.ROLES, needs: [ManageRoles] },
  { id: 'invites', label: t.GUILD_SETTINGS_INVITES, needs: [ManageGuild] },
  { id: 'access', label: t.GUILD_SETTINGS_ACCESS_PAGE, needs: [ManageGuild] },
  { id: 'integrations', label: t.INTEGRATIONS, needs: [ManageGuild, ManageWebhooks] },
  { id: 'app-directory', label: t.APP_DIRECTORY },
  { id: 'safety', label: t.SAFETY_SETUP, needs: [ManageGuild] },
  { id: 'audit-log', label: t.GUILD_SETTINGS_LABEL_AUDIT_LOG, needs: [ViewAuditLog] },
  { id: 'bans', label: t.BANS, needs: [BanMembers, ViewAuditLog] },
  { id: 'automod', label: t.GUILD_SETTINGS_AUTOMOD_TITLE, needs: [ManageGuild] },
  { id: 'community', label: t.GUILD_SETTINGS_COMMUNITY, needs: [ManageGuild] },
  { id: 'template', label: t.GUILD_TEMPLATES, needs: [ManageGuild] },
];

/** The menu item for a server's settings, which don't exist yet. Menus read their children, so it's no component. */
export const renderGuildSettingsItem = ({ features }: Guild, canAny: (...permissions: bigint[]) => boolean) => {
  const isCommunity = features.includes(GuildFeature.Community);

  // AutoMod is part of the safety page of a community.
  const pages = PAGES.filter(({ id, needs }) => {
    return (!needs || canAny(...needs)) && !(isCommunity && id === 'automod');
  });

  return (
    <MenuItem key="settings" id="settings" label={intl.string(t.SERVER_SETTINGS)}>
      {pages.map(({ id, label }) => (
        <MenuItem
          key={id}
          id={`settings-${id}`}
          label={intl.string(label)}
          trailingIndicator={id === 'app-directory' ? { type: 'icon', icon: WindowLaunchIcon } : undefined}
        />
      ))}
    </MenuItem>
  );
};
