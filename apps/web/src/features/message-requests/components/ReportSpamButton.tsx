import type { Channel, User } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Button } from 'discord-mana';
import { useRequestPreview } from '@/features/message-requests/hooks/useRequestPreview';
import { reportSpam } from '@/features/message-requests/lib/requestActions';

/** Nothing when the other person's message can't be reported, because it's gone or the user wrote it. */
export const ReportSpamButton = ({ channel, user }: { channel: Channel; user: User }) => {
  const { message, hasFailed } = useRequestPreview(channel.id, user.id);
  const isTheirs = message?.author.id === user.id;

  if (!isTheirs && (message !== undefined || hasFailed)) {
    return null;
  }

  return (
    <Button
      variant="critical-primary"
      size="sm"
      text={intl.string(t.REPORT_SPAM)}
      disabled={!message}
      onClick={() => message && void reportSpam(message)}
    />
  );
};
