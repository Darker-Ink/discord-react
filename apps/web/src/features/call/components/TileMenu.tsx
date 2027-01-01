import type { Channel } from '@discord/core';
import { useEffect, useEffectEvent } from 'react';
import type { Idle } from '@/features/call/hooks/useIdle';
import type { TileParticipant } from '@/features/call/lib/types';
import { UserMenu } from '@/features/user-menu';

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
export const TileMenu = ({ participant, channel, hold, onClose, onHide }: TileMenuProps) => {
  const handleHide = useEffectEvent(onHide);

  useEffect(() => {
    const release = hold();

    return () => {
      release();
      handleHide();
    };
  }, [hold]);

  return <UserMenu userId={participant.userId} guildId={channel.guild_id} channelId={channel.id} onClose={onClose} />;
};
