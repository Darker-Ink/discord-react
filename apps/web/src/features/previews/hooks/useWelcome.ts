import type { Guild } from '@discord/core';
import { useEffect } from 'react';
import { previewModals } from '@/features/previews/modals';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** Greets the user once in a server that accepted their request to join. */
export const useWelcome = (guild: Guild | undefined) => {
  const isAccepted = useClientStore('joinRequests', ({ requests }) => {
    return requests[guild?.id ?? '']?.application_status === 'APPROVED';
  });

  useEffect(() => {
    if (guild && isAccepted) {
      void previewModals.welcome.open(
        { guild },
        { modalKey: `welcome-${guild.id}`, onCloseCallback: () => void client.joining.ackRequest(guild.id) },
      );
    }
    // A change of the server isn't a reason to greet again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guild?.id, isAccepted]);
};
