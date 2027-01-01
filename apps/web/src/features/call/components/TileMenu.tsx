import type { Channel } from '@discord/core';
import { useEffect, useEffectEvent } from 'react';
import type { Idle } from '@/features/call/hooks/useIdle';
import { useViewItems } from '@/features/call/hooks/useViewItems';
import type { TileParticipant } from '@/features/call/lib/types';
import { UserMenu } from '@/features/user-menu';
import { useCurrentUser, useUser } from '@/shared/hooks/useEntities';
import { PersonMenu } from './PersonMenu';
import { StreamMenu } from './StreamMenu';

interface TileMenuProps {
  participant: TileParticipant;
  channel: Channel;
  isMinimal: boolean;
  hold: Idle['hold'];
  onClose: () => void;

  /** It's gone, however it was closed. */
  onHide: () => void;
}

/** For a right click on a tile, or its button with the dots. */
export const TileMenu = ({ participant, channel, isMinimal, hold, onClose, onHide }: TileMenuProps) => {
  const { userId } = participant;
  const user = useUser(userId);
  const isSelf = useCurrentUser()?.id === userId;
  const view = useViewItems(channel);
  const handleHide = useEffectEvent(onHide);

  useEffect(() => {
    const release = hold();

    return () => {
      release();
      handleHide();
    };
  }, [hold]);

  if (participant.kind === 'stream') {
    return <StreamMenu stream={participant} channel={channel} onClose={onClose} />;
  }

  if (isMinimal && user) {
    return <PersonMenu user={user} channel={channel} onClose={onClose} />;
  }

  return (
    <UserMenu
      userId={userId}
      guildId={channel.guild_id}
      channelId={channel.id}
      callItems={{
        focus: (
          <>
            {channel.guild_id && view.getFocusItem(userId)}
            {isSelf && view.cameraPreview}
          </>
        ),
        view: (
          <>
            {view.getPopOutItem(participant)}
            {view.withoutVideo}
            {isSelf && view.ownCamera}
          </>
        ),
      }}
      onClose={onClose}
    />
  );
};
