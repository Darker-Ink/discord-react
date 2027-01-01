import type { AppDispatcher } from '@core/events';
import { createChannelsStore } from './channels';
import { createCurrentUserStore } from './currentUser';
import { createFriendsStore } from './friends';
import { createFriendSuggestionsStore } from './friendSuggestions';
import { createGuildListStore } from './guildList';
import { createDraftsStore } from './drafts';
import { createGuildsStore } from './guilds';
import { createGuildProfilesStore } from './guildProfiles';
import { createGuildTemplatesStore } from './guildTemplates';
import { createInvitesStore } from './invites';
import { createJoinRequestsStore } from './joinRequests';
import { createMemberVerificationStore } from './memberVerification';
import { createOnboardingStore } from './onboarding';
import { createServerListsStore } from './serverLists';
import { createWelcomeScreensStore } from './welcomeScreens';
import { createGuildSettingsStore } from './guildSettings';
import { createGuildUnreadsStore } from './guildUnreads';
import { createIdleStore } from './idle';
import { createMemberCountsStore } from './memberCounts';
import { createMemberListsStore } from './memberLists';
import { createMemberSearchesStore } from './memberSearches';
import { createMembersStore } from './members';
import { createMessagesStore } from './messages';
import { createNotesStore } from './notes';
import { createOwnPresenceStore } from './ownPresence';
import { createOwnVoiceStore } from './ownVoice';
import { createPresencesStore } from './presences';
import { createProfilesStore } from './profiles';
import { createPinsStore } from './pins';
import { createReactorsStore } from './reactors';
import { createReadStatesStore } from './readStates';
import { createRelationshipsStore } from './relationships';
import { createScheduledEventsStore } from './scheduledEvents';
import { createSessionStore } from './session';
import { createStageInstancesStore } from './stageInstances';
import { createSessionsStore } from './sessions';
import { createSlowmodeStore } from './slowmode';
import { createThreadMemberListsStore } from './threadMemberLists';
import { createThreadMembersStore } from './threadMembers';
import { createTypingStore } from './typing';
import { createUploadsStore } from './uploads';
import { createUsersStore } from './users';
import { createUserSettingsStore } from './userSettings';
import { createViewedRolesStore } from './viewedRoles';
import { createVoiceChannelsStore } from './voiceChannels';
import { createVoiceEffectsStore } from './voiceEffects';
import { createVoiceParticipantsStore } from './voiceParticipants';
import { createVoiceStatesStore } from './voiceStates';

/** The order matters: stores that read others come after them, so they see an event's changes. */
export const createStores = (dispatcher: AppDispatcher) => {
  const currentUser = createCurrentUserStore(dispatcher);

  const independent = {
    currentUser,
    users: createUsersStore(dispatcher),
    profiles: createProfilesStore(dispatcher),
    notes: createNotesStore(dispatcher),
    relationships: createRelationshipsStore(dispatcher),
    friendSuggestions: createFriendSuggestionsStore(dispatcher),
    presences: createPresencesStore(dispatcher, { currentUser }),
    guilds: createGuildsStore(dispatcher),
    members: createMembersStore(dispatcher),
    memberLists: createMemberListsStore(dispatcher),
    threadMembers: createThreadMembersStore(dispatcher),
    memberCounts: createMemberCountsStore(dispatcher),
    memberSearches: createMemberSearchesStore(dispatcher),
    channels: createChannelsStore(dispatcher),
    guildSettings: createGuildSettingsStore(dispatcher),
    viewedRoles: createViewedRolesStore(dispatcher),
    userSettings: createUserSettingsStore(dispatcher),
    idle: createIdleStore(dispatcher),
    sessions: createSessionsStore(dispatcher),
    typing: createTypingStore(dispatcher),
    slowmode: createSlowmodeStore(dispatcher),
    uploads: createUploadsStore(dispatcher),
    drafts: createDraftsStore(dispatcher),
    voiceStates: createVoiceStatesStore(dispatcher),
    voiceChannels: createVoiceChannelsStore(dispatcher),
    voiceEffects: createVoiceEffectsStore(dispatcher),
    ownVoice: createOwnVoiceStore(dispatcher),
    stageInstances: createStageInstancesStore(dispatcher),
    guildProfiles: createGuildProfilesStore(dispatcher),
    welcomeScreens: createWelcomeScreensStore(dispatcher),
    memberVerification: createMemberVerificationStore(dispatcher),
    joinRequests: createJoinRequestsStore(dispatcher),
    onboarding: createOnboardingStore(dispatcher),
    invites: createInvitesStore(dispatcher),
    guildTemplates: createGuildTemplatesStore(dispatcher),
    serverLists: createServerListsStore(dispatcher),
    scheduledEvents: createScheduledEventsStore(dispatcher),
  };

  const readStates = createReadStatesStore(dispatcher, independent);
  const ownPresence = createOwnPresenceStore(independent);

  return {
    ...independent,
    readStates,
    messages: createMessagesStore(dispatcher, independent),
    ownPresence,
    threadMemberLists: createThreadMemberListsStore({ ...independent, ownPresence }),
    pins: createPinsStore(dispatcher, independent),
    reactors: createReactorsStore(dispatcher),

    guildUnreads: createGuildUnreadsStore({
      currentUser: independent.currentUser,
      guilds: independent.guilds,
      members: independent.members,
      channels: independent.channels,
      guildSettings: independent.guildSettings,
      readStates,
    }),

    friends: createFriendsStore(independent),
    guildList: createGuildListStore(independent),
    voiceParticipants: createVoiceParticipantsStore(independent),

    // Last, so everything is there when it says the client is ready.
    session: createSessionStore(dispatcher),
  };
};

export type Stores = ReturnType<typeof createStores>;
