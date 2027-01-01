import type { Channel } from '@discord/core';
import clsx from 'clsx';
import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'wouter';
import { SpaceGateScreen, useSpaceGate } from '@/features/age-checks';
import { setCallChatOpen, useAreToastsMuted, useIsCallChatOpen } from '@/features/call/lib/callScreens';
import { useIsFullScreen } from '@/features/call/lib/fullScreen';
import { useChannelName, useFormattedChannelName } from '@/shared/hooks/useChannelName';
import { useGuild } from '@/shared/hooks/useEntities';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { getChannelPath } from '@/shared/lib/routes';
import { CallChat } from './CallChat';
import styles from './CallShell.module.css';
import { ChatToasts } from './ChatToasts';

interface CallShellProps {
  channel: Channel;

  /** Opens the chat at this message. */
  messageId: string | null;

  /** Gets what has to be over the call. */
  renderCall: (overlay: ReactNode) => ReactNode;

  /** Between the call and its messages. */
  sidebar?: ReactNode;
}

/** What voice and stage channels have in common: the title, the messages next to the call and the new ones over it. */
export const CallShell = ({ channel, messageId, renderCall, sidebar }: CallShellProps) => {
  const { id, guild_id: guildId } = channel;
  const [, navigate] = useLocation();
  const gate = useSpaceGate(channel);
  const isChatOpen = useIsCallChatOpen(id);
  const areToastsMuted = useAreToastsMuted(id);
  const isFullScreen = useIsFullScreen();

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

  const toasts = !isChatOpen && !areToastsMuted && (
    <ChatToasts
      channelId={id}
      onOpen={(message) => {
        setCallChatOpen(id, true);
        navigate(getChannelPath(guildId, id, message.id));
      }}
    />
  );

  return (
    <main className={clsx(styles.screen, isFullScreen && styles.fullScreen)} aria-label={useChannelName(channel)}>
      {gate ? (
        <SpaceGateScreen channel={channel} gate={gate} />
      ) : (
        <>
          {renderCall(toasts)}
          {sidebar}
          {isChatOpen && <CallChat channel={channel} messageId={messageId} />}
        </>
      )}
    </main>
  );
};
