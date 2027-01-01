import type { Channel } from '@discord/core';
import { useMemo } from 'react';
import { useCall, type TileParticipant } from '@/features/call';
import { useStage } from './useStage';

/** The tiles on a stage: what's shared, then whoever speaks. */
export const useSpeakerTiles = (channel: Channel): TileParticipant[] => {
  const { participants } = useCall(channel.id);
  const { speakers } = useStage(channel);

  return useMemo(() => {
    const tiles = participants.filter((participant) => participant.kind !== 'activity');
    const ids = speakers.map(({ state }) => state.user_id);

    const onStage = (kind: TileParticipant['kind']) => {
      return ids.flatMap((userId) => tiles.find((tile) => tile.kind === kind && tile.userId === userId) ?? []);
    };

    return [...onStage('stream'), ...onStage('user')];
  }, [participants, speakers]);
};
