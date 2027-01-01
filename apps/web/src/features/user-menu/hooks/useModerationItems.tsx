import { getGuildPermissions, MemberFlags, Permissions, type User } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { MenuItem } from 'discord-mana';
import { moderationModals, updateMember } from '@/features/moderation';
import { userModals } from '@/features/users';
import { useCurrentUser, useGuild, useMember } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { client } from '@/shared/lib/client';
import { isTimedOut } from '@/shared/lib/isTimedOut';
import { renderRolesItem } from '@/features/user-menu/lib/renderRolesItem';

/** The server had onboarding at some point, so members can be verified by hand. */
const HAD_ONBOARDING = 'GUILD_ONBOARDING_EVER_ENABLED';

/** Any of them opens the mod view. */
const MOD_VIEW_PERMISSIONS = [
  Permissions.Administrator,
  Permissions.ManageGuild,
  Permissions.BanMembers,
  Permissions.KickMembers,
  Permissions.ModerateMembers,
  Permissions.ManageRoles,
  Permissions.ManageNicknames,
];

/** What the user can do with someone in a server. Menus read their children, so these can't be components. */
export const useModerationItems = (user: User, guildId: string) => {
  const guild = useGuild(guildId);
  const userId = useCurrentUser()?.id ?? '';
  const member = useMember(guildId, user.id);

  // What the user can do comes from these two.
  const canOpenModView = useGuildPermissions(guildId).canAny(...MOD_VIEW_PERMISSIONS);

  if (!guild) {
    return {};
  }

  const { id: targetId, username } = user;
  const isSelf = targetId === userId;

  const canManage = (permission: bigint) => client.permissions.canManageUser(guildId, permission, targetId);

  const isAdmin = Boolean(getGuildPermissions(guild, member, targetId) & Permissions.Administrator);
  const canTimeOut = !isSelf && !isAdmin && canManage(Permissions.ModerateMembers);
  const until = member?.communication_disabled_until;
  const canChangeNickname = !isSelf && canManage(Permissions.ManageNicknames);

  const canModerate =
    canManage(Permissions.ModerateMembers) && canManage(Permissions.KickMembers) && canManage(Permissions.BanMembers);

  const canVerify =
    !isSelf &&
    member &&
    (guild.features as string[]).includes(HAD_ONBOARDING) &&
    (canModerate || canManage(Permissions.ManageGuild) || canManage(Permissions.ManageRoles));

  const flags = member?.flags ?? 0;
  const isVerified = Boolean(flags & MemberFlags.BypassesVerification);

  const timeout =
    member && isTimedOut(member) ? (
      <MenuItem
        id="remove-timeout"
        label={intl.formatToPlainString(t.ENABLE_GUILD_COMMUNICATION_FOR_USER, { user: username })}
        color="danger"
        action={() => void moderationModals.removeTimeout.open({ guildId, user, until: until! })}
      />
    ) : (
      <MenuItem
        id="timeout"
        label={intl.formatToPlainString(t.DISABLE_GUILD_COMMUNICATION_FOR_USER, { user: username })}
        color="danger"
        action={() => void moderationModals.timeout.open({ guildId, users: [{ ...user, nick: member?.nick }] })}
      />
    );

  return {
    // Changing how the user looks in a server is in the settings, which don't have it yet.
    nickname: isSelf ? (
      <MenuItem id="change-nickname" label={intl.string(t.CHANGE_IDENTITY)} />
    ) : (
      canChangeNickname && (
        <MenuItem
          id="change-nickname"
          label={intl.string(t.CHANGE_NICKNAME)}
          action={() => {
            const target = { ...user, nick: member?.nick };

            void userModals.nickname.open({ guildId, user: target, isMe: false, canChange: true });
          }}
        />
      )
    ),

    roles: member && renderRolesItem(guild, member),

    // The mod view doesn't exist yet.
    modView: canOpenModView && <MenuItem id="mod-view" label={intl.string(t.GUILD_MEMBER_MOD_VIEW_TITLE)} />,

    verify: canVerify && (
      <MenuItem
        id="verify"
        label={intl.string(isVerified ? t.MANUALLY_UNVERIFY_MEMBER : t.MANUALLY_VERIFY_MEMBER)}
        action={() => void updateMember(guildId, targetId, { flags: flags ^ MemberFlags.BypassesVerification })}
      />
    ),

    timeout: canTimeOut && timeout,

    kick: !isSelf && canManage(Permissions.KickMembers) && (
      <MenuItem
        id="kick"
        label={intl.formatToPlainString(t.KICK_USER, { user: username })}
        color="danger"
        action={() => void moderationModals.kick.open({ guildId, users: [user] })}
      />
    ),

    ban: !isSelf && !user.bot && canManage(Permissions.BanMembers) && (
      <MenuItem
        id="ban"
        label={intl.formatToPlainString(t.BAN_USER, { user: username })}
        color="danger"
        action={() => void moderationModals.ban.open({ guildId, users: [user] })}
      />
    ),
  };
};
