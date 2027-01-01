import { GuildFeature, type Guild } from '@discord/core';
import { useState } from 'react';
import { changeFeature, hasFeature, saveOrTell } from '@/features/server-settings/pages/safety/lib/saveSafety';
import { useIsOwner } from './useIsOwner';

/** Whether only administrators can prune members. */
export const usePruneRestriction = (guild: Guild) => {
  const { isOwner } = useIsOwner(guild);
  const [pending, setPending] = useState<boolean>();

  const change = async (isOn: boolean) => {
    setPending(isOn);
    await saveOrTell(guild.id, { features: changeFeature(guild, GuildFeature.PruneRequiresAdmin, isOn) });
    setPending(undefined);
  };

  return { isOn: pending ?? hasFeature(guild, GuildFeature.PruneRequiresAdmin), canChange: isOwner, change };
};
