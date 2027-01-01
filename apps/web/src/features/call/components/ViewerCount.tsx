import type { CallStream, Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { EyeIcon, Tooltip } from 'discord-mana';
import { useCall } from '@/features/call/hooks/useCall';
import { useStreamViewers } from '@/features/call/hooks/useStreamViewers';
import { getDisplayName } from '@/shared/lib/names';
import styles from './ViewerCount.module.css';

/** From this many on, there are no names in the tooltip. */
const MAX_NAMES = 3;

interface ViewerCountProps {
  stream: CallStream;
  channel: Channel;
}

/** How many people watch a screen. */
export const ViewerCount = ({ stream, channel }: ViewerCountProps) => {
  const viewers = useStreamViewers(stream.id);
  const { participants } = useCall(channel.id);
  const count = viewers.length;

  const names = viewers.map((user) => {
    const person = participants.find(({ kind, id }) => kind === 'user' && id === user.id);

    return person?.kind === 'user' ? person.name : getDisplayName(user);
  });

  if (count === 0) {
    return null;
  }

  const label =
    count < MAX_NAMES
      ? intl.formatToPlainString(t.CALL_PARTICIPANTS_MULTIPLE, {
          users: count,
          user1: names[0],
          user2: names[1] ?? '',
          commaSeparatedUsers: '',
          lastUser: '',
        })
      : intl.formatToPlainString(t.SPECTATORS, { numViewers: count });

  return (
    <Tooltip text={label}>
      <div className={styles.viewers}>
        <EyeIcon className={styles.icon} size="custom" width={24} height={24} color="currentColor" />
        <span aria-hidden>{count}</span>
      </div>
    </Tooltip>
  );
};
