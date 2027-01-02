import { Routes } from '@core/constants';
import type { ActionContext } from './context';

export interface StudentHubInfo {
  id: string;
  name: string;
  icon: string | null;
}

interface HubLookup {
  /** The code for the hub was sent. */
  has_matching_guild: boolean;

  /** The hubs that the address could be for. */
  guilds_info: StudentHubInfo[];
}

/** Getting into the hubs of schools, with an email address from there. */
export const createStudentHubActions = ({ rest }: ActionContext) => ({
  /** Sends a code to the address if it's clear which hub it's for. */
  sendCode: (email: string, guildId?: string) => {
    return rest.post<HubLookup>(Routes.studentHubs.lookup, {
      body: { email, guild_id: guildId, allow_multiple_guilds: true, use_verification_code: true },
    });
  },

  /** Joins the hub. */
  verifyCode: (email: string, guildId: string, code: string) => {
    return rest.post<{ guild?: { id: string } | null }>(Routes.studentHubs.verifyCode, {
      body: { code, guild_id: guildId, email },
    });
  },

  /** For schools without a hub. */
  joinWaitlist: (email: string, school: string) => {
    return rest.post(Routes.studentHubs.waitlist, { body: { email, school } });
  },
});
