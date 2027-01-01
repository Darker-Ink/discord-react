import { isPrivateChannel, type Channel } from '@discord/core';
import { useIsElsewhere } from '@/features/call/hooks/useIsElsewhere';
import { useIsCallChatOpen, useIsVideoOnly } from '@/features/call/lib/callScreens';
import type { TileParticipant } from '@/features/call/lib/types';
import { ChatButton } from './ChatButton';
import { CurrentSpeakers } from './CurrentSpeakers';
import { LiveBadge } from './LiveBadge';
import { MembersButton } from './MembersButton';
import { StreamViewers } from './StreamViewers';

interface CallToolbarProps {
  channel: Channel;

  /** The large one. */
  focused: TileParticipant | null;
}

/** The right side of the header. */
export const CallToolbar = ({ channel, focused }: CallToolbarProps) => {
  const isVideoOnly = useIsVideoOnly(channel.id);
  const isElsewhere = useIsElsewhere(channel.id);
  const isChatOpen = useIsCallChatOpen(channel.id) || isElsewhere;

  return (
    <>
      {focused?.kind === 'stream' && <StreamViewers stream={focused} channel={channel} />}
      {isVideoOnly && <CurrentSpeakers channel={channel} />}
      {focused?.kind === 'stream' && <LiveBadge stream={focused} size="large" hasQuality />}
      {isVideoOnly && <MembersButton channel={channel} />}
      {!isChatOpen && !isPrivateChannel(channel) && <ChatButton channelId={channel.id} />}
    </>
  );
};
