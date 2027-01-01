import type { Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { UserFlags } from 'discord-api-types/v10';
import { clsx } from 'clsx';
import { Avatar, BotTag, CircleXIcon, Clickable, getDefaultAvatarURL, Popout, Text, Tooltip } from 'discord-mana';
import { useRef, type MouseEvent } from 'react';
import { removeFromRole } from '@/features/server-settings/pages/roles/lib/removeFromRole';
import type { RoleMember } from '@/features/server-settings/pages/roles/hooks/useRoleMembers';
import { UserMenu } from '@/features/user-menu';
import { ProfilePopout } from '@/features/user-profile';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useUser } from '@/shared/hooks/useEntities';
import { useStreamerMode } from '@/shared/lib/streamerMode';
import { getUserTag } from '@/shared/lib/names';
import styles from './RoleMemberRow.module.css';

interface RoleMemberRowProps {
  guildId: string;
  role: Role;
  member: RoleMember;

  /** The role can't be taken from anyone. */
  isFixed: boolean;
}

export const RoleMemberRow = ({ guildId, role, member, isFixed }: RoleMemberRowProps) => {
  const { name } = member;
  const user = useUser(member.user.id);
  const rowRef = useRef<HTMLElement>(null);
  const hidesTag = useStreamerMode('hidesPersonalInfo');

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <UserMenu {...props} userId={member.user.id} guildId={guildId} />
  ));

  const remove = (event: MouseEvent) => {
    event.stopPropagation();

    if (!isFixed) {
      removeFromRole(guildId, role, member, event.shiftKey);
    }
  };

  return (
    user && (
      <>
        <Popout
          targetElementRef={rowRef}
          position="left"
          renderPopout={({ closePopout }) => (
            <ProfilePopout user={user} guildId={guildId} channelId={null} closePopout={closePopout} />
          )}
        >
          {(popoutProps) => (
            <Clickable {...popoutProps} innerRef={rowRef} className={styles.row} onContextMenu={openContextMenu}>
              <Avatar size="SIZE_24" src={getDefaultAvatarURL(user, 24)} aria-label={name} className={styles.avatar} />

              <div className={styles.names}>
                <Text tag="span" variant="body-sm/semibold" color="text-strong">
                  {name}
                </Text>

                {user.bot && (
                  <span className={styles.bot}>
                    <BotTag verified={((user.public_flags ?? 0) & UserFlags.VerifiedBot) !== 0} />
                  </span>
                )}

                {!hidesTag && (
                  <Text tag="span" variant="body-sm/normal" color="interactive-text-default" className={styles.tag}>
                    {getUserTag(user)}
                  </Text>
                )}
              </div>

              <Tooltip text={intl.string(isFixed ? t.ROLE_REMOVE_MEMBER_MANAGED : t.ROLE_REMOVE_MEMBER_CONFIRM_TITLE)}>
                <Clickable className={clsx(styles.remove, isFixed && styles.fixed)} onClick={remove}>
                  <CircleXIcon size="xs" color="currentColor" />
                </Clickable>
              </Tooltip>
            </Clickable>
          )}
        </Popout>

        {contextMenu}
      </>
    )
  );
};
