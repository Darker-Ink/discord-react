import type { Channel, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { useLongestFirstMessage } from '@/features/message-requests/hooks/useLongestFirstMessage';
import { useRequestPreview } from '@/features/message-requests/hooks/useRequestPreview';
import { reportSpam } from '@/features/message-requests/lib/requestActions';

/** Nothing when the other person's message can't be reported, because it's gone or the user wrote it. */
export const ReportSpamButton = ({ channel, user }: { channel: Channel; user: User }) => {
  const { message: preview, hasFailed } = useRequestPreview(channel.id, user.id);
  const loaded = useLongestFirstMessage(channel.id, user.id);
  const message = loaded ?? (preview?.author.id === user.id ? preview : undefined);

  if (!message && (preview !== undefined || hasFailed)) {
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
