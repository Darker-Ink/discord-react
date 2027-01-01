import type { StoreApi } from 'zustand/vanilla';
import { isEqual } from '@core/lib';
import { getUserSetting } from '@core/userSettings';
import type { CallsState } from './calls';
import { createDerivedStore } from './createDerivedStore';
import type { OwnPresenceState } from './ownPresence';
import type { OwnVoiceState } from './ownVoice';
import { isBlockedOrIgnored, type RelationshipsState } from './relationships';
import type { UserSettingsState } from './userSettings';

export interface IncomingCallsState {
  /** The DMs and groups where someone calls the user. Empty while they don't want to be disturbed. */
  channelIds: string[];
}

interface UsedStores {
  calls: StoreApi<CallsState>;
  ownVoice: StoreApi<OwnVoiceState>;
  ownPresence: StoreApi<OwnPresenceState>;
  relationships: StoreApi<RelationshipsState>;
  userSettings: StoreApi<UserSettingsState>;
}

/** Calls that ring on this device. */
export const createIncomingCallsStore = (stores: UsedStores): StoreApi<IncomingCallsState> => {
  const isUndisturbed = () => {
    return (
      stores.ownPresence.getState().status === 'dnd' ||
      getUserSetting(stores.userSettings.getState().settings, 'quietMode')
    );
  };

  return createDerivedStore<IncomingCallsState>(Object.values(stores), { channelIds: [] }, (previous) => {
    const { userId, channelId: joinedId } = stores.ownVoice.getState();
    const relationships = stores.relationships.getState();

    const channelIds = Object.values(stores.calls.getState().calls)
      .filter(({ channelId, callers, isUnavailable }) => {
        const caller = callers[userId ?? ''];

        return (
          caller !== undefined && !isUnavailable && channelId !== joinedId && !isBlockedOrIgnored(relationships, caller)
        );
      })
      .map(({ channelId }) => channelId);

    const next = isUndisturbed() ? [] : channelIds;

    return isEqual(next, previous.channelIds) ? previous : { channelIds: next };
  });
};
