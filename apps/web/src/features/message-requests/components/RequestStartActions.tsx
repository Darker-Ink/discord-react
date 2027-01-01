import type { Channel, User } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Button } from 'discord-mana';
import { useRequestAnswer } from '@/features/message-requests/hooks/useRequestAnswer';
import { ReportSpamButton } from './ReportSpamButton';

/** At the start of the conversation, while it's a request. */
export const RequestStartActions = ({ channel, user }: { channel: Channel; user: User }) => {
  const { pending, answer } = useRequestAnswer(channel.id);

  return (
    <>
      <Button
        size="sm"
        text={intl.string(t.MESSAGE_REQUEST_ACCEPT)}
        disabled={pending !== null}
        loading={pending === 'accept'}
        onClick={() => void answer('accept')}
      />

      <Button
        size="sm"
        variant="secondary"
        text={intl.string(t.MESSAGE_REQUEST_IGNORE)}
        disabled={pending !== null}
        loading={pending === 'ignore'}
        onClick={() => void answer('ignore')}
      />

      <ReportSpamButton channel={channel} user={user} />
    </>
  );
};
