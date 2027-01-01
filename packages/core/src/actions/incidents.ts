import { HOUR, Routes } from '@core/constants';
import type { Guild } from '@core/types';
import type { ActionContext } from './context';

export interface IncidentActions {
  pausesInvites: boolean;
  pausesDms: boolean;

  /** How long, in hours. 24 at most. */
  hours?: number;
}

const DEFAULT_HOURS = 2;

/** What moderators can do against raids. The server's `incidents_data` changes with a `GUILD_UPDATE`. */
export const createIncidentActions = ({ rest }: ActionContext) => ({
  /** Pauses invites or direct messages between members, or both. Without either of them everything works again. */
  setPaused: (guildId: string, { pausesInvites, pausesDms, hours = DEFAULT_HOURS }: IncidentActions) => {
    const until = new Date(Date.now() + hours * HOUR).toISOString();

    return rest.put<Guild['incidents_data']>(Routes.autoMod.incidentActions(guildId), {
      body: {
        invites_disabled_until: pausesInvites ? until : null,
        dms_disabled_until: pausesDms ? until : null,
        lockdown_duration_hours: pausesInvites || pausesDms ? hours : null,
      },
    });
  },
});
