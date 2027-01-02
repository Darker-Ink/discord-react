import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Avatar, CircleXIcon, Clickable, getAvatarSize, Text, useProfileAssets } from 'discord-mana';
import type { ReactNode } from 'react';
import hoverStyles from '@/features/server-settings/components/HoverRow.module.css';
import { getChannelLabel, type ChannelSummary } from '@/shared/lib/channels';
import { getDisplayName } from '@/shared/lib/names';
import columns from './InviteColumns.module.css';
import styles from './InviteTableRow.module.css';

interface InviteAuthorProps {
  user?: Pick<User, 'id' | 'username' | 'global_name' | 'avatar'>;
  channel?: ChannelSummary | null;
}

const InviteAuthor = ({ user, channel }: InviteAuthorProps) => {
  const assets = useProfileAssets();

  return (
    <div className={styles.author}>
      {user && (
        <Avatar
          size="SIZE_24"
          className={styles.avatar}
          src={assets.profileAvatarURL({ user, canAnimate: false, size: getAvatarSize('SIZE_24') })}
          aria-hidden
        />
      )}

      <div className={styles.names}>
        {user && <div className={styles.cut}>{getDisplayName(user)}</div>}

        {channel && (
          <Text variant="body-xs/normal" color="text-default" className={styles.cut}>
            {getChannelLabel(channel)}
          </Text>
        )}
      </div>
    </div>
  );
};

interface InviteTableRowProps extends InviteAuthorProps {
  /** Nobody can use it at the moment. */
  isPaused: boolean;

  /** The code, or whatever else brings people in. */
  source: ReactNode;

  uses: ReactNode;
  expires: ReactNode;
  roles?: ReactNode;
  onRemove: () => void;
}

/** One way into the server. */
export const InviteTableRow = ({
  user,
  channel,
  isPaused,
  source,
  uses,
  expires,
  roles,
  onRemove,
}: InviteTableRowProps) => (
  <div role="row" className={clsx(hoverStyles.row, styles.row, { [styles.paused]: isPaused })}>
    <div role="cell" className={clsx(columns.inviter, styles.cell)}>
      <InviteAuthor user={user} channel={channel} />
    </div>

    <div role="cell" className={clsx(columns.code, styles.cell)}>
      {source}
    </div>

    <div role="cell" className={clsx(columns.uses, styles.cell)}>
      <Text variant="body-sm/normal" className={styles.number}>
        {uses}
      </Text>
    </div>

    <div role="cell" className={clsx(columns.expires, styles.cell)}>
      <Text variant="body-sm/normal" className={styles.number}>
        {expires}
      </Text>
    </div>

    <div role="cell" className={clsx(columns.roles, styles.cell)}>
      {roles}

      <Clickable className={styles.remove} aria-label={intl.string(t.REMOVE)} onClick={onRemove}>
        <CircleXIcon size="xs" color="currentColor" />
      </Clickable>
    </div>
  </div>
);
