import type { Guild, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { HammerIcon, IdIcon, Menu, MenuGroup, MenuItem } from 'discord-mana';
import { moderationModals, useModerationRights } from '@/features/moderation';
import { openModView, useCanOpenModView } from '@/features/mod-view';

interface ApplicantMenuProps {
  guild: Guild;
  user: User;
  onClose: () => void;
}

/** What moderators can do with someone who applied, next to answering them. */
export const ApplicantMenu = ({ guild, user, onClose }: ApplicantMenuProps) => {
  const canOpenModView = useCanOpenModView(guild.id);
  const { canBan } = useModerationRights(guild.id, user);

  return (
    <Menu
      navId="member-application-context-menu"
      aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>
        {canOpenModView && (
          <MenuItem
            id="mod-view"
            label={intl.string(t.GUILD_MEMBER_MOD_VIEW_TITLE)}
            action={() => openModView(guild.id, user.id)}
          />
        )}
      </MenuGroup>

      <MenuGroup>
        {canBan && (
          <MenuItem
            id="ban"
            label={intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_BAN_USER)}
            icon={HammerIcon}
            color="danger"
            action={() => void moderationModals.ban.open({ guildId: guild.id, users: [user] })}
          />
        )}

        <MenuItem
          id="copyUserId"
          label={intl.string(t.COPY_ID_USER)}
          icon={IdIcon}
          action={() => void navigator.clipboard.writeText(user.id)}
        />
      </MenuGroup>
    </Menu>
  );
};
