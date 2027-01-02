import { HOUR, Routes } from '@core/constants';
import type { Guild } from '@core/types';
import type { ActionContext } from './context';

export interface IncidentActions {
  pausesInvites: boolean;
  pausesDms: boolean;

  /** How long, in hours. 24 at most. */
  hours?: number;
}

export type RaidOutcome = 'LEGITIMATE_ACTIVITY' | 'DM_SPAM' | 'JOIN_RAID' | 'OTHER';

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

  /** Puts an alert for the other moderators in the server's safety channel. */
  reportRaid: (guildId: string) => rest.post(Routes.autoMod.reportRaid(guildId)),

  /** Ends the alert about a raid, and says what it was. Without a message when the alert was never seen. */
  resolveRaid: (guildId: string, messageId: string | null, outcome: RaidOutcome) => {
    return rest.post(Routes.autoMod.falseAlarm(guildId), { body: { alert_message_id: messageId, reason: outcome } });
  },

  /** Lets people mention each other again, after AutoMod stopped it because there were too many. */
  endMentionRaid: (guildId: string) => rest.post(Routes.autoMod.clearMentionRaid(guildId)),
});
