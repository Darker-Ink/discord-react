import { guildModals } from '@/features/guilds/modals';
import { client } from '@/shared/lib/client';

export const openCreateServer = (initialSlide?: 'template' | 'join') => {
  const username = client.stores.currentUser.getState().user?.username ?? '';

  return guildModals.createServer.open({ username, initialSlide });
};
