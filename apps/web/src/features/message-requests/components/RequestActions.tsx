import type { Channel, User } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Button } from 'discord-mana';
import { useRequestAnswer } from '@/features/message-requests/hooks/useRequestAnswer';
import styles from './RequestActions.module.css';

export interface ActionsProps {
  channel: Channel;
  user: User;
  onAccept: () => void;
  onIgnore: () => void;
}

export const RequestActions = ({ channel, onAccept, onIgnore }: ActionsProps) => {
  const { pending, answer } = useRequestAnswer(channel.id, (kind) => (kind === 'accept' ? onAccept() : onIgnore()));

  return (
    <div className={styles.actions}>
      <Button
        variant="secondary"
        size="sm"
        text={intl.string(t.MESSAGE_REQUEST_IGNORE)}
        disabled={pending !== null}
        loading={pending === 'ignore'}
        onClick={() => void answer('ignore')}
      />

      <Button
        size="sm"
        text={intl.string(t.MESSAGE_REQUEST_ACCEPT)}
        disabled={pending !== null}
        loading={pending === 'accept'}
        onClick={() => void answer('accept')}
      />
    </div>
  );
};
