import { Routes } from '@core/constants';
import { getSnowflakeAt } from '@core/lib';
import { getApplicantListId, getApplicantPosition } from '@core/stores';
import type { RawChannel } from '@core/gateway/normalize';
import type { GuildJoinRequest, JoinRequestStatus } from '@core/types';
import type { ActionContext } from './context';

interface ApplicantPage {
  isOldestFirst?: boolean;
}

const PAGE_SIZE = 100;

/** The people who ask to join a server, for its moderators. */
export const createApplicantActions = ({ rest, dispatcher, stores }: ActionContext) => {
  /** The lists that have everyone. */
  const finished = new Set<string>();

  /** The lists that were loaded from their old end. */
  const oldestFirst = new Set<string>();

  dispatcher.subscribe('READY', () => {
    finished.clear();
    oldestFirst.clear();
  });

  /** Starts where the list ends. */
  const getCursor = (guildId: string, status: JoinRequestStatus, isOldestFirst: boolean) => {
    const { lists, requests } = stores.applicants.getState();
    const ids = lists[getApplicantListId(guildId, status)] ?? [];
    const last = requests[ids.at(isOldestFirst ? -1 : 0) ?? ''];

    return last ? getApplicantPosition(last) : isOldestFirst ? guildId : getSnowflakeAt(Date.now());
  };

  /** Loads the next 100 of them, or nothing once everyone is known. */
  const load = async (guildId: string, status: JoinRequestStatus, { isOldestFirst = false }: ApplicantPage = {}) => {
    const listId = getApplicantListId(guildId, status);

    if (finished.has(listId) || stores.applicants.getState().loading[listId]) {
      return;
    }

    // What's known of the list can't be next to what comes now.
    if (oldestFirst.has(listId) !== isOldestFirst) {
      dispatcher.dispatch('APPLICANTS_RESET', { guildId, status });
    }

    if (isOldestFirst) {
      oldestFirst.add(listId);
    } else {
      oldestFirst.delete(listId);
    }

    const cursor = getCursor(guildId, status, isOldestFirst);

    dispatcher.dispatch('APPLICANTS_LOADING', { guildId, status });

    try {
      const { guild_join_requests: requests = [], total } = await rest.get<{
        guild_join_requests?: GuildJoinRequest[];
        total: number;
      }>(Routes.members.joinRequests(guildId), {
        query: { status, limit: PAGE_SIZE, [isOldestFirst ? 'after' : 'before']: cursor },
      });

      if (requests.length < PAGE_SIZE) {
        finished.add(listId);
      }

      dispatcher.dispatch('APPLICANTS_LOADED', { guildId, status, requests, total });
    } catch (error) {
      dispatcher.dispatch('APPLICANTS_LOADED', { guildId, status });

      throw error;
    }
  };

  return {
    load,

    /** All requests of one person, with the old ones. */
    loadHistory: async (guildId: string, userId: string) => {
      const requests = await rest.get<GuildJoinRequest[]>(Routes.members.userJoinRequests(guildId, userId));

      dispatcher.dispatch('APPLICANT_HISTORY_LOADED', { guildId, userId, requests });
    },

    answer: async (
      guildId: string,
      requestId: string,
      action: Extract<JoinRequestStatus, 'APPROVED' | 'REJECTED'>,
      reason?: string,
    ) => {
      const request = await rest.patch<GuildJoinRequest>(Routes.members.joinRequest(guildId, requestId), {
        body: { action, rejection_reason: reason },
      });

      dispatcher.dispatch('GUILD_JOIN_REQUEST_UPDATE', {
        guild_id: guildId,
        request,
        status: request.application_status,
      });
    },

    /** What the person in the group DM for an application wrote. */
    loadInterviewed: async (requestId: string) => {
      dispatcher.dispatch('APPLICANT_LOADED', {
        request: await rest.get<GuildJoinRequest>(Routes.members.anyJoinRequest(requestId)),
      });
    },

    /** Opens a group DM with the person to talk about it. Resolves with the id of the channel. */
    interview: async (requestId: string) => {
      const channel = await rest.post<RawChannel>(Routes.members.joinRequestChannel(requestId));

      dispatcher.dispatch('CHANNEL_CREATE', channel);

      return channel.id;
    },
  };
};
