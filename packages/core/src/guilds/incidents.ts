import { HOUR } from '@core/constants';
import type { Guild } from '@core/types';

/** How long a warning about a raid is shown. */
const WARNING_TIME = 2 * HOUR;

export interface GuildIncidents {
  /** People join in masses. */
  hasRaid: boolean;

  /** Many direct messages look like spam. */
  hasDmSpam: boolean;

  /** When direct messages between members and invites work again, in milliseconds. Null when they do. */
  dmsPausedUntil: number | null;

  invitesPausedUntil: number | null;
}

const isRecent = (time: string | null | undefined, now: number) => {
  return Boolean(time) && Date.parse(time!) + WARNING_TIME > now;
};

const getFuture = (time: string | null | undefined, now: number) => {
  const value = Date.parse(time ?? '');

  return value > now ? value : null;
};

/** What's wrong in a server at the moment. Null when nothing is. */
export const getIncidents = ({ incidents_data: data }: Guild, now = Date.now()): GuildIncidents | null => {
  const incidents = {
    hasRaid: isRecent(data?.raid_detected_at, now),
    hasDmSpam: isRecent(data?.dm_spam_detected_at, now),
    dmsPausedUntil: getFuture(data?.dms_disabled_until, now),
    invitesPausedUntil: getFuture(data?.invites_disabled_until, now),
  };

  return Object.values(incidents).some(Boolean) ? incidents : null;
};
