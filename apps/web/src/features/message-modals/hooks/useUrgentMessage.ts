import { UserFlags } from '@discord/core';
import { useEffect } from 'react';
import { useRoute } from 'wouter';
import { navigate } from 'wouter/use-browser-location';
import { messageModals } from '@/features/message-modals/modals';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { CHANNELS_ROUTE, getChannelPath } from '@/shared/lib/routes';

/** The account that Discord writes to people with. */
const DISCORD_USER_ID = '643945264868098049';

/** Says that Discord wrote something urgent, until its DM is opened. */
export const useUrgentMessage = () => {
  const [, params] = useRoute(CHANNELS_ROUTE);
  const flags = useClientStore('currentUser', ({ user }) => user?.flags ?? 0);
  const channelId = useClientStore('privateChannels', ({ directMessageIds }) => directMessageIds[DISCORD_USER_ID]);
  const isUrgent = (flags & UserFlags.HasUnreadUrgentMessages) !== 0;
  const isOpen = channelId !== undefined && params?.['*']?.split('/')[0] === channelId;

  useEffect(() => {
    if (!isUrgent) {
      return;
    }

    if (isOpen) {
      const user = client.stores.currentUser.getState().user;

      void client.account
        .updateAccount({ flags: (user?.flags ?? 0) & ~UserFlags.HasUnreadUrgentMessages })
        .catch(() => undefined);

      return;
    }

    const openMessage = () => {
      const id = client.stores.privateChannels.getState().directMessageIds[DISCORD_USER_ID];

      if (id) {
        navigate(getChannelPath(null, id));
      }
    };

    void messageModals.urgentMessage.open({ onOpenMessage: openMessage }, { modalKey: 'urgent-message' });
  }, [isUrgent, isOpen]);
};
