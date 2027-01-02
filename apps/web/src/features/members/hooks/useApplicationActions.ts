import { getJoinRequestId, type GuildJoinRequest } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { useState } from 'react';
import { navigate } from 'wouter/use-browser-location';
import { answerApplication, guildModals } from '@/features/guilds';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';

const showError = () => showToast({ text: intl.string(t.ERROR_GENERIC_TITLE), variant: 'critical' });

/** What moderators can do with someone who applied. */
export const useApplicationActions = (request: GuildJoinRequest) => {
  const [isBusy, setIsBusy] = useState(false);
  const { guild_id: guildId, interview_channel_id: channelId } = request;
  const requestId = getJoinRequestId(request);

  const run = async (action: () => Promise<unknown>) => {
    setIsBusy(true);

    try {
      await action();
    } catch {
      showError();
    } finally {
      setIsBusy(false);
    }
  };

  return {
    isBusy,
    approve: () => void run(() => answerApplication(guildId, requestId, 'APPROVED')),
    reject: () => void guildModals.rejectApplication.open({ guildId, requestId, onError: showError }),

    /** Goes to the group DM to talk about it. */
    interview: () => {
      const isKnown = channelId && client.stores.channels.getState().channels[channelId];

      void run(async () => {
        navigate(getChannelPath(null, isKnown ? channelId : await client.applicants.interview(requestId)));
      });
    },
  };
};
