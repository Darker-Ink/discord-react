import { useMemo } from 'react';
import { INSTANCE_PRESETS } from '@discord-react/core';
import { useStore } from 'zustand';
import { client } from '@/shared/lib/client';

/** The instance in use, and every one that can be picked. */
export const useInstances = () => {
  const { current, saved } = useStore(client.stores.instances);
  const instances = useMemo(() => [...INSTANCE_PRESETS, ...saved], [saved]);
  return { current, instances };
};
