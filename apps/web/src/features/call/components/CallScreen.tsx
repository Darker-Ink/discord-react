import type { Channel } from '@discord/core';
import clsx from 'clsx';
import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { SpaceGateScreen, useSpaceGate } from '@/features/age-checks';
import { useCall } from '@/features/call/hooks/useCall';
import { useIsInCall } from '@/features/call/hooks/useIsInCall';
import { setCallChatOpen, useAreToastsMuted, useIsCallChatOpen } from '@/features/call/lib/callScreens';
import { useIsFullScreen } from '@/features/call/lib/fullScreen';
import { useChannelName, useFormattedChannelName } from '@/shared/hooks/useChannelName';
import { useGuild } from '@/shared/hooks/useEntities';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { getChannelPath } from '@/shared/lib/routes';
import { CallChat } from './CallChat';
import { CallHeader } from './CallHeader';
import styles from './CallScreen.module.css';
import { CallToolbar } from './CallToolbar';
import { CallView } from './CallView';
import { ChatToasts } from './ChatToasts';
import { EmptyCall } from './EmptyCall';

interface CallScreenProps {
  channel: Channel;

  /** Opens the chat at this message. */
  messageId: string | null;
}

/** A voice channel: who's in it, and its messages next to them. */
export const CallScreen = ({ channel, messageId }: CallScreenProps) => {
  const { id, guild_id: guildId } = channel;
  const [, navigate] = useLocation();
  const gate = useSpaceGate(channel);
  const { participants } = useCall(id);
  const isInCall = useIsInCall(id);
  const isChatOpen = useIsCallChatOpen(id);
  const areToastsMuted = useAreToastsMuted(id);
  const isFullScreen = useIsFullScreen();
  const people = participants.filter((participant) => participant.kind === 'user');

  usePageTitle({
    location: useGuild(guildId)?.name,
    subsection: useFormattedChannelName(channel),
  });

  useEffect(() => {
    if (messageId) {
      setCallChatOpen(id, true);
    }
  }, [id, messageId]);

  useEffect(() => () => setCallChatOpen(id, false), [id]);

  return (
    <main className={clsx(styles.screen, isFullScreen && styles.fullScreen)} aria-label={useChannelName(channel)}>
      {gate ? (
        <SpaceGateScreen channel={channel} gate={gate} />
      ) : (
        <>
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
            overlay={
              !isChatOpen &&
              !areToastsMuted && (
                <ChatToasts
                  channelId={id}
                  onOpen={(message) => {
                    setCallChatOpen(id, true);
                    navigate(getChannelPath(guildId, id, message.id));
                  }}
                />
              )
            }
          />

          {isChatOpen && <CallChat channel={channel} messageId={messageId} />}
        </>
      )}
    </main>
  );
};
