import type { Channel } from '@discord/core';
import { useCall } from '@/features/call/hooks/useCall';
import { useIsInCall } from '@/features/call/hooks/useIsInCall';
import { CallHeader } from './CallHeader';
import { CallShell } from './CallShell';
import { CallToolbar } from './CallToolbar';
import { CallView } from './CallView';
import { EmptyCall } from './EmptyCall';

interface CallScreenProps {
  channel: Channel;

  /** Opens the chat at this message. */
  messageId: string | null;
}

/** A voice channel: who's in it, and its messages next to them. */
export const CallScreen = ({ channel, messageId }: CallScreenProps) => {
  const { participants } = useCall(channel.id);
  const isInCall = useIsInCall(channel.id);
  const people = participants.filter((participant) => participant.kind === 'user');

  return (
    <CallShell
      channel={channel}
      messageId={messageId}
      renderCall={(overlay) => (
        <CallView
          channel={channel}
          placeholder={isInCall ? undefined : <EmptyCall channel={channel} people={people} />}
          renderHeader={(focused) => (
            <CallHeader
              channel={channel}
              isInCall={isInCall}
              stream={focused?.kind === 'stream' ? focused : null}
              toolbar={<CallToolbar channel={channel} focused={focused} />}
            />
          )}
          overlay={overlay}
        />
      )}
    />
  );
};
