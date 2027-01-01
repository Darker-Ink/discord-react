import type { Channel } from '@discord/core';
import { useState } from 'react';
import { CallShell, setCallChatOpen } from '@/features/call';
import { useStageWelcome } from '@/features/stages/hooks/useStageWelcome';
import { RequestsPanel } from './RequestsPanel';
import { StageView } from './StageView';

interface StageScreenProps {
  channel: Channel;

  /** Opens the chat at this message. */
  messageId: string | null;
}

/** A stage channel: who speaks, who listens, and its messages next to them. */
export const StageScreen = ({ channel, messageId }: StageScreenProps) => {
  const [hasRequests, setRequestsOpen] = useState(false);

  useStageWelcome();

  const openRequests = () => {
    setCallChatOpen(channel.id, false);
    setRequestsOpen(true);
  };

  return (
    <CallShell
      channel={channel}
      messageId={messageId}
      renderCall={(overlay) => (
        <StageView
          channel={channel}
          onOpenRequests={hasRequests ? undefined : openRequests}
          overlay={overlay}
        />
      )}
      sidebar={hasRequests && <RequestsPanel channel={channel} onClose={() => setRequestsOpen(false)} />}
    />
  );
};
