import { useId, useState } from 'react';
import clsx from 'clsx';
import { Avatar, Button, Text, getDefaultAvatarURL } from 'discord-mana';
import { getGroupName } from '@/features/dms/lib/groups';
import { GroupAvatar } from '@/shared/components/GroupAvatar';
import { getDisplayName, getUserTag } from '@/shared/lib/userNames';
import type { InviteSuggestion, UserSuggestion } from '@/features/invites/lib/suggestions';
import styles from './InviteRow.module.css';

const describeUser = ({ user, status = 'offline', activity }: UserSuggestion) => ({
  name: getDisplayName(user),

  subtext: activity ? (
    <Text variant="body-xs/medium" color="text-status-online" lineClamp={1}>
      {activity}
    </Text>
  ) : (
    <Text variant="body-xs/normal" color="text-muted" lineClamp={1}>
      {getUserTag(user)}
    </Text>
  ),

  avatar: (
    <Avatar
      size="SIZE_32"
      src={getDefaultAvatarURL(user, 32)}
      status={status === 'offline' ? undefined : status}
      aria-hidden
    />
  ),
});

interface InviteRowProps {
  suggestion: InviteSuggestion;

  /** Shows that they're in the server already, in place of the button. */
  isMember: boolean;

  isSent: boolean;

  /** There's no link to send yet. */
  isDisabled: boolean;

  onInvite: () => Promise<void>;
}

/** Someone, or a group, with a button that sends them the invite. */
export const InviteRow = ({ suggestion, isMember, isSent, isDisabled, onInvite }: InviteRowProps) => {
  const nameId = useId();
  const buttonId = useId();
  const [isPending, setPending] = useState(false);

  const { name, subtext, avatar } =
    suggestion.type === 'user'
      ? describeUser(suggestion)
      : {
          name: getGroupName(suggestion.group),
          subtext: null,
          avatar: <GroupAvatar group={suggestion.group} recipients={suggestion.group.recipients} />,
        };

  const invite = async () => {
    setPending(true);
    await onInvite();
    setPending(false);
  };

  return (
    <div className={clsx(styles.row, { [styles.member]: isMember })}>
      {avatar}

      <div className={styles.names}>
        <Text id={nameId} variant="body-md/semibold" color={isMember ? 'text-muted' : 'text-default'} lineClamp={1}>
          {name}
        </Text>

        {subtext}
      </div>

      {isMember ? (
        <Text variant="body-sm/medium" color="text-muted">
          Member
        </Text>
      ) : (
        <Button
          id={buttonId}
          aria-labelledby={`${buttonId} ${nameId}`}
          size="sm"
          variant="secondary"
          text={isSent ? 'Sent' : 'Invite'}
          loading={isPending}
          disabled={isSent || isDisabled}
          onClick={() => void invite()}
        />
      )}
    </div>
  );
};
