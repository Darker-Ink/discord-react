import { AgeGatedFeature, isBlockedByAge, isKnownTeen } from '@discord/core';
import type { SensitiveMediaLock } from 'discord-mana';
import { useMemo } from 'react';
import { openAgeCheck } from '@/features/settings';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';

/** Keeps sensitive media blurred for teens, and where the law asks for an age check before it's shown. */
export const useSensitiveMediaLock = (): SensitiveMediaLock => {
  const user = useCurrentUser();
  const isTeen = isKnownTeen(user);

  const needsAgeCheck = useClientStore('account', (account) => {
    return isBlockedByAge(account, user, AgeGatedFeature.SensitiveContentSettings);
  });

  return useMemo(() => ({ isTeen, onAgeCheck: needsAgeCheck ? openAgeCheck : undefined }), [isTeen, needsAgeCheck]);
};
