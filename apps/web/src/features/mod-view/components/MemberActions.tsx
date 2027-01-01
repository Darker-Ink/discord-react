import type { Member, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  ChatIcon,
  Clickable,
  ClockWarningIcon,
  HammerIcon,
  IdIcon,
  Tooltip,
  UserMinusIcon,
  type IconProps,
} from 'discord-mana';
import type { ComponentType } from 'react';
import { openConversation } from '@/features/dms';
import { moderationModals, useModerationRights } from '@/features/moderation';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { isTimedOut } from '@/shared/lib/isTimedOut';
import styles from './MemberActions.module.css';

interface ActionProps {
  label: string;
  icon: ComponentType<IconProps>;
  iconColor?: string;
  isDisabled?: boolean;
  onClick: () => void;
}

const Action = ({ label, icon: Icon, iconColor = 'var(--text-default)', isDisabled = false, onClick }: ActionProps) => (
  <Tooltip text={label}>
    <Clickable
      className={clsx(styles.action, isDisabled && styles.disabled)}
      aria-label={label}
      aria-disabled={isDisabled}
      tabIndex={isDisabled ? -1 : 0}
      onClick={isDisabled ? undefined : onClick}
    >
      <div className={styles.inner}>
        <Icon size="custom" width={24} height={24} color={iconColor} />
      </div>
    </Clickable>
  </Tooltip>
);

interface MemberActionsProps {
  guildId: string;
  user: User;

  /** Undefined once they left. */
  member: Member | undefined;

  onClose: () => void;
}

export const MemberActions = ({ guildId, user, member, onClose }: MemberActionsProps) => {
  const isSelf = useCurrentUser()?.id === user.id;
  const { canKick, canBan, canTimeOut } = useModerationRights(guildId, user);

  const toggleTimeout = () => {
    if (member && isTimedOut(member)) {
      void moderationModals.removeTimeout.open({ guildId, user, until: member.communication_disabled_until! });
    } else {
      void moderationModals.timeout.open({ guildId, users: [{ ...user, nick: member?.nick }] });
    }
  };

  return (
    <div className={styles.actions}>
      <Action
        label={intl.string(t.SEND_DM)}
        icon={ChatIcon}
        iconColor="currentColor"
        isDisabled={isSelf}
        onClick={() => {
          onClose();
          void openConversation(user.id);
        }}
      />

      {member && (
        <Action
          label={intl.string(t.KICK)}
          icon={UserMinusIcon}
          isDisabled={!canKick}
          onClick={() => void moderationModals.kick.open({ guildId, users: [user] })}
        />
      )}

      <Action
        label={intl.string(t.BAN)}
        icon={HammerIcon}
        isDisabled={!canBan}
        onClick={() => void moderationModals.ban.open({ guildId, users: [user] })}
      />

      {member && (
        <Action
          label={intl.string(isTimedOut(member) ? t.REMOVE : t.TIMEOUT_USER)}
          icon={ClockWarningIcon}
          isDisabled={!canTimeOut}
          onClick={toggleTimeout}
        />
      )}

      <Action
        label={intl.string(t.COPY_ID)}
        icon={IdIcon}
        onClick={() => void navigator.clipboard.writeText(user.id)}
      />
    </div>
  );
};
