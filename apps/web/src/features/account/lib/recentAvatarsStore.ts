import { createStore } from 'zustand/vanilla';
import type { RecentAvatar } from '@discord/core';
import { errorMessage } from '@/features/modals';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';
import { client } from '@/shared/lib/client';

interface RecentAvatarsState {
  avatars: RecentAvatar[];
  isLoading: boolean;
  error?: string;

  /** 0 when they have to be loaded again. */
  loadedAt: number;
}

const MAX_AGE = 5 * 60 * 1000;

export const recentAvatarsStore = createStore<RecentAvatarsState>(() => ({
  avatars: [],
  isLoading: false,
  loadedAt: 0,
}));

clearOnLogout(recentAvatarsStore);

export const loadRecentAvatars = async () => {
  const { isLoading, loadedAt } = recentAvatarsStore.getState();

  if (isLoading || Date.now() - loadedAt < MAX_AGE) {
    return;
  }

  recentAvatarsStore.setState({ isLoading: true, error: undefined });

  try {
    recentAvatarsStore.setState({ avatars: await client.account.getRecentAvatars(), loadedAt: Date.now() });
  } catch (error) {
    recentAvatarsStore.setState({ error: errorMessage(error) });
  } finally {
    recentAvatarsStore.setState({ isLoading: false });
  }
};

export const removeRecentAvatar = async (avatarId: string) => {
  await client.account.removeRecentAvatar(avatarId);

  recentAvatarsStore.setState(({ avatars }) => ({ avatars: avatars.filter(({ id }) => id !== avatarId) }));
};
