import type { Guild, Member } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, PlusSmallIcon, Popout, Text, Tooltip } from 'discord-mana';
import { useImperativeHandle, useRef, type Ref } from 'react';
import { useGivableRoles } from '@/features/user-profile/hooks/useGivableRoles';
import { giveRole } from '@/features/user-profile/lib/memberRoles';
import styles from './AddRoleButton.module.css';
import { RoleMenu } from './RoleMenu';

interface AddRoleButtonProps {
  guild: Guild;
  member: Member;
  hasLabel: boolean;
  buttonRef: Ref<HTMLElement>;
}

export const AddRoleButton = ({ guild, member, hasLabel, buttonRef }: AddRoleButtonProps) => {
  const targetRef = useRef<HTMLElement>(null);
  const roles = useGivableRoles(guild, member);
  const label = intl.string(t.GUILD_SETTINGS_MEMBERS_ADD_ROLE);

  useImperativeHandle(buttonRef, () => targetRef.current!);

  return (
    <Popout
      targetElementRef={targetRef}
      position="bottom"
      align="center"
      renderPopout={({ closePopout }) => (
        <RoleMenu
          guild={guild}
          roles={roles}
          onSelect={(roleId) => void giveRole(guild.id, member.user_id, roleId)}
          onClose={closePopout}
        />
      )}
    >
      {(props) => (
        <Tooltip asContainer text={label} shouldShow={hasLabel ? false : undefined} ariaHidden>
          <Clickable
            {...props}
            innerRef={targetRef}
            className={clsx(styles.button, hasLabel && styles.labelled)}
            aria-label={label}
          >
            <PlusSmallIcon size="sm" color="currentColor" />

            {hasLabel && (
              <Text variant="body-xs/normal" color="none">
                {label}
              </Text>
            )}
          </Clickable>
        </Tooltip>
      )}
    </Popout>
  );
};
