import type { Channel } from '@discord/core';
import { useEffect, useState } from 'react';
import { useStage } from './useStage';

/** Whether a moderator is asked to start the stage, and not shown who's in it. They can go on without that. */
export const useStageStart = (channel: Channel) => {
  const { isModerator, isLive, ownState } = useStage(channel);
  const canStart = isModerator && !isLive;
  const isInStage = ownState !== null;
  const [isShown, setShown] = useState(canStart && !isInStage);

  useEffect(() => {
    if (!canStart) {
      setShown(false);
    } else if (!isInStage) {
      setShown(true);
    }
  }, [canStart, isInStage]);

  return { isShown, skip: () => setShown(false) };
};
