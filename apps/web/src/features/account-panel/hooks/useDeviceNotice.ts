import { SECOND } from '@discord/core';
import { useEffect, useState } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useDevices } from '@/features/voice';

const DURATION = 5 * SECOND;

/** The name of the device that's used now, for a moment after the one that the user chose was unplugged in a call. */
export const useDeviceNotice = (kind: 'input' | 'output') => {
  const { selected, isReplacement } = useDevices(kind);
  const isConnected = useClientStore('ownVoice', ({ channelId }) => channelId !== null);
  const isNews = isConnected && isReplacement;
  const [isOver, setOver] = useState(false);

  useEffect(() => {
    if (!isNews) {
      return;
    }

    const timer = setTimeout(() => setOver(true), DURATION);

    return () => {
      clearTimeout(timer);
      setOver(false);
    };
  }, [isNews]);

  return isNews && !isOver ? selected.name : undefined;
};
