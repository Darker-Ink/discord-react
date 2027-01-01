import { onboardNewMember } from '@/features/onboarding/lib/onboardMember';
import { client } from '@/shared/lib/client';
import { getGuild } from '@/shared/lib/guildData';
import { openServer } from '@/shared/lib/openServer';

/** Joins a public server and goes there. Discord says nothing when that fails. */
export const joinGuild = async (guildId: string) => {
  try {
    const joined = await client.joining.join(guildId);

    if (joined?.show_verification_form || (await onboardNewMember(guildId)) !== 'left') {
      await openServer(guildId);
    }
  } catch {
    // It isn't public anymore, or the user can't be in more servers.
  }
};

/** Goes to a server. In one that the user isn't in, they only look around. */
export const visitGuild = async (guildId: string) => {
  try {
    if (!getGuild(guildId)) {
      await client.joining.lurk(guildId);
    }

    await openServer(guildId);
  } catch {
    // It isn't public anymore.
  }
};
