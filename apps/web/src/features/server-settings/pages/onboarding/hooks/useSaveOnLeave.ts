import type { Guild } from '@discord/core';
import { useEffect, useEffectEvent } from 'react';
import { isSetUp } from '@/features/server-settings/pages/onboarding/lib/steps';

/** While it's set up for the first time there's no "Save", so each step is saved when it's left. */
export const useSaveOnLeave = (guild: Guild, save: (guild: Guild) => Promise<unknown>) => {
  const leave = useEffectEvent(() => {
    if (!isSetUp(guild)) {
      void save(guild);
    }
  });

  useEffect(() => () => leave(), []);
};
