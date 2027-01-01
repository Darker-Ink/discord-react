import { GuildFeature, Permissions, type Guild } from '@discord-react/core';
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
  label: string;

  /** Any of them shows it. Without this, everyone who can open the settings sees it. */
  needs?: bigint[];
}

/** Opens somewhere else. */
const APP_DIRECTORY = 'App Directory';

const EXPRESSIONS = [ManageGuildExpressions, CreateGuildExpressions];

const PAGES: SettingsPage[] = [
  { label: 'Server Profile' },
  { label: 'Server Tag', needs: [ManageGuild] },
  { label: 'Engagement' },
  { label: 'Emoji', needs: EXPRESSIONS },
  { label: 'Stickers', needs: EXPRESSIONS },
  { label: 'Soundboard', needs: EXPRESSIONS },
  { label: 'Members', needs: [ManageGuild, ManageRoles, ManageNicknames, BanMembers, KickMembers, ModerateMembers] },
  { label: 'Roles', needs: [ManageRoles] },
  { label: 'Invites', needs: [ManageGuild] },
  { label: 'Access', needs: [ManageGuild] },
  { label: 'Integrations', needs: [ManageGuild, ManageWebhooks] },
  { label: APP_DIRECTORY },
  { label: 'Safety Setup', needs: [ManageGuild] },
  { label: 'Audit Log', needs: [ViewAuditLog] },
  { label: 'Bans', needs: [BanMembers, ViewAuditLog] },
  { label: 'AutoMod', needs: [ManageGuild] },
  { label: 'Community Settings', needs: [ManageGuild] },
  { label: 'Server Template', needs: [ManageGuild] },
];

/** The menu item for a server's settings, which don't exist yet. Menus read their children, so it's no component. */
export const renderGuildSettingsItem = ({ features }: Guild, canAny: (...permissions: bigint[]) => boolean) => {
  const isCommunity = features.includes(GuildFeature.Community);

  // AutoMod is part of the safety page of a community.
  const pages = PAGES.filter(({ label, needs }) => {
    return (!needs || canAny(...needs)) && !(isCommunity && label === 'AutoMod');
  });

  return (
    <MenuItem key="settings" id="settings" label="Server Settings">
      {pages.map(({ label }) => (
        <MenuItem
          key={label}
          id={`settings-${label}`}
          label={label}
          trailingIndicator={label === APP_DIRECTORY ? { type: 'icon', icon: WindowLaunchIcon } : undefined}
        />
      ))}
    </MenuItem>
  );
};
