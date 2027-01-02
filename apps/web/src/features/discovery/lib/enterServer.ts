import { APIError, ErrorCode, isLurking } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { getServerLimit } from '@/features/invites/lib/serverLimit';
import { onboardNewMember } from '@/features/onboarding/lib/onboardMember';
import { greetIn } from '@/features/previews/lib/joined';
import { client } from '@/shared/lib/client';
import { getGuild } from '@/shared/lib/guildData';
import { openServer } from '@/shared/lib/openServer';
import { serverAlerts } from './serverAlerts';

/** False when it's nothing that Discord says something about. */
const explain = (error: unknown) => {
  switch (error instanceof APIError ? error.code : undefined) {
    case ErrorCode.TooManyGuilds:
      void serverAlerts.tooManyServers.open({ limit: getServerLimit() });

      return true;

    case ErrorCode.GuildFull:
      void serverAlerts.serverFull.open();

      return true;

    default:
      return false;
  }
};

/** Goes to a server. In one that the user isn't in, they only look around. */
export const visitServer = async (guildId: string) => {
  try {
    if (!getGuild(guildId)) {
      await client.joining.lurk(guildId);
    }

    await openServer(guildId);
  } catch (error) {
    if (explain(error) || !(error instanceof APIError)) {
      return;
    }

    if (error.code === ErrorCode.InvitesPaused) {
      showToast({ text: intl.string(t.INVITES_DISABLED_TIP), variant: 'critical' });
    } else if (error.code === ErrorCode.UserBanned) {
      showToast({ text: intl.string(t.INSTANT_INVITE_BANNED), variant: 'critical' });
    }
  }
};

/** Joins a public server and goes there, also from looking around in it. False when it didn't work. */
export const joinServer = async (guildId: string, source?: string) => {
  const { currentUser, members } = client.stores;
  const userId = currentUser.getState().user?.id ?? '';
  const isVisiting = isLurking(getGuild(guildId), members.getState().members[guildId]?.[userId]);

  try {
    const joined = await client.joining.join(guildId, { source });

    if (joined?.show_verification_form || (await onboardNewMember(guildId)) !== 'left') {
      // From looking around they stay where they are.
      if (isVisiting) {
        greetIn(guildId);
      } else {
        await openServer(guildId);
      }
    }

    return true;
  } catch (error) {
    explain(error);

    return false;
  }
};
