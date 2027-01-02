import {
  ClientGuildFeature,
  getJoinRequestId,
  GuildFeature,
  hasGuildFeature,
  Permissions,
  type Guild,
  type GuildJoinRequest,
  type JoinRequestStatus,
} from '@discord/core';
import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';

interface ApplicationsView {
  /** The one that's open next to the list. */
  openId?: string;

  isOldestFirst?: boolean;
}

const EMPTY: ApplicationsView = {};

/** By server. */
const store = createStore<Record<string, ApplicationsView>>()(() => ({}));

clearOnLogout(store);

const update = (guildId: string, changes: ApplicationsView) => {
  store.setState((views) => ({ [guildId]: { ...views[guildId], ...changes } }));
};

export const useApplicationsView = (guildId: string) => useStore(store, (views) => views[guildId] ?? EMPTY);

export const openApplication = (request: GuildJoinRequest) => {
  update(request.guild_id, { openId: getJoinRequestId(request) });
};

export const closeApplication = (guildId: string) => update(guildId, { openId: undefined });

export const setOldestFirst = (guildId: string, isOldestFirst: boolean) => update(guildId, { isOldestFirst });

export const isAnswered = (status: JoinRequestStatus) => status === 'APPROVED' || status === 'REJECTED';

/** People apply to join the server, and moderators answer them. */
export const canReviewApplications = (guild: Guild, can: (permission: bigint) => boolean) => {
  return (
    hasGuildFeature(guild, ClientGuildFeature.ManualApproval) &&
    hasGuildFeature(guild, GuildFeature.MemberVerificationGateEnabled) &&
    can(Permissions.KickMembers)
  );
};
