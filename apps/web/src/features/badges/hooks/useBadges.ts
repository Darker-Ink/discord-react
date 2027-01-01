import type { Badge, Loadable } from '@discord/core';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const NONE: Badge[] = [];

/** All of Discord's badges, and which of them someone has. It loads them. */
export const useBadges = (userId: string | undefined) => {
  const loadable = useClientStore('badges', ({ badges }): Loadable<Badge[]> | undefined => badges[userId ?? '']);
  const isOld = loadable?.loadedAt === 0;

  useEffect(() => {
    if (userId) {
      void client.badges.load(userId);
    }
  }, [userId, isOld]);

  return { ...loadable, badges: loadable?.value ?? NONE };
};
