import { intl, t } from '@discord-react/intl';
import { useId, useState } from 'react';
import clsx from 'clsx';
import { Avatar, Button, Text, getDefaultAvatarURL } from 'discord-mana';
import { getGroupName } from '@/features/dms/lib/groups';
import { getGroupPictureURL } from '@/shared/lib/groupIcons';
import { getDisplayName, getUserTag } from '@/shared/lib/names';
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
      aria-label={getDisplayName(user)}
    />
  ),
});

interface InviteRowProps {
  suggestion: InviteSuggestion;

  /** Shows that they're in the server already, in place of the button. */
  isMember: boolean;

  isSent: boolean;

  onInvite: () => Promise<void>;
}

/** Someone, or a group, with a button that sends them the invite. */
export const InviteRow = ({ suggestion, isMember, isSent, onInvite }: InviteRowProps) => {
  const nameId = useId();
  const buttonId = useId();
  const [isPending, setPending] = useState(false);

  const { name, subtext, avatar } =
    suggestion.type === 'user'
      ? describeUser(suggestion)
      : {
          name: getGroupName(suggestion.group),
          subtext: null,
          avatar: (
            <Avatar
              size="SIZE_32"
              src={getGroupPictureURL(suggestion.group, 32)}
              aria-label={getGroupName(suggestion.group)}
            />
          ),
        };

  const invite = async () => {
    setPending(true);
    await onInvite();
    setPending(false);
  };

  return (
    <div className={clsx(styles.row, { [styles.member]: isMember })}>
      <div className={styles.info}>
        {avatar}

        <div className={styles.names}>
          <Text id={nameId} tag="strong" variant="body-md/semibold" lineClamp={1}>
            {name}
          </Text>

          {subtext && <div className={styles.details}>{subtext}</div>}
        </div>
      </div>

      {isMember ? (
        <Text variant="body-sm/medium" color="text-muted">
          {intl.string(t.INVITE_FRIEND_MODAL_MEMBER)}
        </Text>
      ) : (
        <Button
          id={buttonId}
          aria-labelledby={`${buttonId} ${nameId}`}
          size="sm"
          variant="secondary"
          text={intl.string(isSent ? t.INVITE_FRIEND_MODAL_SENT : t.INVITE_FRIEND_MODAL_INVITE)}
          loading={isPending}
          disabled={isSent}
          onClick={() => void invite()}
        />
      )}
    </div>
  );
};
