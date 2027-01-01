import { isNsfwGuild, type Channel, type SpaceGate } from '@discord/core';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { getOpenChannelId } from '@/shared/lib/routes';
import { findSpaceGate } from '@/shared/lib/spaceGate';
import { leaveSpace } from '@/features/age-checks/lib/leaveSpace';
import { ageCheckModals } from '@/features/age-checks/modals';

/** Asks for the birthday, or says why it can't be opened, when a server or channel for adults is opened. */
export const useAgePrompt = (channel: Channel, gate: SpaceGate) => {
  const isServer = isNsfwGuild(useGuild(channel.guild_id));
  const birthdayState = useClientStore('currentUser', ({ user }) => user?.nsfw_allowed);

  useEffect(() => {
    const leave = () => {
      const isAllowed = client.stores.currentUser.getState().user?.nsfw_allowed === true;
      const canStay = isAllowed && findSpaceGate(channel) !== 'ageCheck';

      if (!canStay && getOpenChannelId() === channel.id) {
        leaveSpace(channel.guild_id);
      }
    };

    // `null` is for accounts from before Discord asked for it.
    if (gate && birthdayState === null && gate !== 'ageCheck') {
      void ageCheckModals.birthday.open({ isServer }, { onCloseCallback: leave });
    } else if (isServer && gate && gate !== 'question') {
      void ageCheckModals.noAccess.open({ gate }, { onCloseCallback: leave });
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps -- once for each channel, and when the server changes.
  }, [channel.id, isServer]);
};
