import type { AppDispatcher } from '@core/events';
import { createBillingStore } from './billing';
import { createAccountStore } from './account';
import { createAgeChecksStore } from './ageChecks';
import { createCallsStore } from './calls';
import { createCallParticipantsStore } from './callParticipants';
import { createCallVideosStore } from './callVideos';
import { createCallViewsStore } from './callViews';
import { createArchivedThreadsStore } from './archivedThreads';
import { createChannelsStore } from './channels';
import { createCollectiblesStore } from './collectibles';
import { createCommandsStore } from './commands';
import { createCurrentUserStore } from './currentUser';
import { createForumPostsStore } from './forumPosts';
import { createFriendsStore } from './friends';
import { createFriendSuggestionsStore } from './friendSuggestions';
import { createGamesStore } from './games';
import { createGameAnnouncementsStore } from './gameAnnouncements';
import { createGameFriendsStore } from './gameFriends';
import { createGameRelationshipsStore } from './gameRelationships';
import { createGuildListStore } from './guildList';
import { createDraftsStore } from './drafts';
import { createFeatureReadStatesStore } from './featureReadStates';
import { createGameOrganizationsStore } from './gameOrganizations';
import { createBoostsStore } from './boosts';
import { createGameServersStore } from './gameServers';
import { createPowerupsStore } from './powerups';
import { createGuildsStore } from './guilds';
import { createExpressionsStore } from './expressions';
import { createGuildProfilesStore } from './guildProfiles';
import { createGuildTemplatesStore } from './guildTemplates';
import { createIncomingCallsStore } from './incomingCalls';
import { createInteractionsStore } from './interactions';
import { createGiftsStore } from './gifts';
import { createInvitesStore } from './invites';
import { createApplicantsStore } from './applicants';
import { createJoinRequestsStore } from './joinRequests';
import { createLibraryStore } from './library';
import { createMemberVerificationStore } from './memberVerification';
import { createOnboardingStore } from './onboarding';
import { createServerHubsStore } from './serverHubs';
import { createServerListsStore } from './serverLists';
import { createWelcomeScreensStore } from './welcomeScreens';
import { createGuildSettingsStore } from './guildSettings';
import { createGuildUnreadsStore } from './guildUnreads';
import { createHiddenMediaStore } from './hiddenMedia';
import { createIdleStore } from './idle';
import { createMediaScansStore } from './mediaScans';
import { createMemberCountsStore } from './memberCounts';
import { createMemberListsStore } from './memberLists';
import { createMemberSearchesStore } from './memberSearches';
import { createMembersStore } from './members';
import { createMessagePreviewsStore } from './messagePreviews';
import { createMessagesStore } from './messages';
import { createNotesStore } from './notes';
import { createOwnPresenceStore } from './ownPresence';
import { createOwnVoiceStore } from './ownVoice';
import { createPresencesStore } from './presences';
import { createApplicationIdentitiesStore } from './applicationIdentities';
import { createProfileWidgetsStore } from './profileWidgets';
import { createWidgetConfigsStore } from './widgetConfigs';
import { createRecentActivityStore } from './recentActivity';
import { createWishlistsStore } from './wishlists';
import { createBadgesStore } from './badges';
import { createProfilesStore } from './profiles';
import { createPinsStore } from './pins';
import { createReactorsStore } from './reactors';
import { createPrivateChannelsStore } from './privateChannels';
import { createReaders } from './createReaders';
import { createRtcConnectionsStore } from './rtcConnections';
import { createSpeakingStore } from './speaking';
import { createStreamPreviewsStore } from './streamPreviews';
import { createStreamSettingsStore } from './streamSettings';
import { createStreamsStore } from './streams';
import { createVoiceSettingsStore } from './voiceSettings';
import { createReadStatesStore } from './readStates';
import { createRecentMentionsStore } from './recentMentions';
import { createRelationshipsStore } from './relationships';
import { createActivityInstancesStore } from './activityInstances';
import { createEventRsvpsStore } from './eventRsvps';
import { createSavedMessagesStore } from './savedMessages';
import { createScheduledEventsStore } from './scheduledEvents';
import { createScheduledMessagesStore } from './scheduledMessages';
import { createSearchStore } from './search';
import { createSessionStore } from './session';
import { createSoundsStore } from './sounds';
import { createAppActivitiesStore } from './appActivities';
import { createRunningGameStore } from './runningGame';
import { createSpotifyStore } from './spotify';
import { createStageInstancesStore } from './stageInstances';
import { createSessionsStore } from './sessions';
import { createSlowmodeStore } from './slowmode';
import { createThreadMemberListsStore } from './threadMemberLists';
import { createThreadMembersStore } from './threadMembers';
import { createStickerPacksStore } from './stickerPacks';
import { createTopExpressionsStore } from './topExpressions';
import { createTypingStore } from './typing';
import { createUploadsStore } from './uploads';
import { createUsersStore } from './users';
import { createUnreadInboxStore } from './unreadInbox';
import { createUserSettingsStore } from './userSettings';
import { createRaidAlertsStore } from './raidAlerts';
import { createViewedRolesStore } from './viewedRoles';
import { createVoiceChannelsStore } from './voiceChannels';
import { createVoiceEffectsStore } from './voiceEffects';
import { createVoiceParticipantsStore } from './voiceParticipants';
import { createViewsStore } from './views';
import { createVoiceStatesStore } from './voiceStates';

/** The order matters: stores that read others come after them, so they see an event's changes. */
export const createStores = (dispatcher: AppDispatcher) => {
  const currentUser = createCurrentUserStore(dispatcher);

  const independent = {
    currentUser,
    users: createUsersStore(dispatcher),
    profiles: createProfilesStore(dispatcher),
    profileWidgets: createProfileWidgetsStore(dispatcher),
    widgetConfigs: createWidgetConfigsStore(dispatcher),
    applicationIdentities: createApplicationIdentitiesStore(dispatcher),
    wishlists: createWishlistsStore(dispatcher),
    badges: createBadgesStore(dispatcher),
    recentActivity: createRecentActivityStore(dispatcher),
    notes: createNotesStore(dispatcher),
    account: createAccountStore(dispatcher),
    ageChecks: createAgeChecksStore(dispatcher),
    library: createLibraryStore(dispatcher),
    billing: createBillingStore(dispatcher),
    relationships: createRelationshipsStore(dispatcher),
    gameRelationships: createGameRelationshipsStore(dispatcher),
    gameAnnouncements: createGameAnnouncementsStore(dispatcher),
    calls: createCallsStore(dispatcher),
    friendSuggestions: createFriendSuggestionsStore(dispatcher),
    presences: createPresencesStore(dispatcher, { currentUser }),
    games: createGamesStore(dispatcher),
    guilds: createGuildsStore(dispatcher),
    members: createMembersStore(dispatcher),
    memberLists: createMemberListsStore(dispatcher),
    threadMembers: createThreadMembersStore(dispatcher),
    memberCounts: createMemberCountsStore(dispatcher),
    memberSearches: createMemberSearchesStore(dispatcher),
    channels: createChannelsStore(dispatcher, { currentUser }),
    guildSettings: createGuildSettingsStore(dispatcher),
    viewedRoles: createViewedRolesStore(dispatcher),
    raidAlerts: createRaidAlertsStore(dispatcher),
    userSettings: createUserSettingsStore(dispatcher),
    idle: createIdleStore(dispatcher),
    mediaScans: createMediaScansStore(dispatcher),
    sessions: createSessionsStore(dispatcher),
    typing: createTypingStore(dispatcher),
    slowmode: createSlowmodeStore(dispatcher),
    uploads: createUploadsStore(dispatcher),
    drafts: createDraftsStore(dispatcher),
    interactions: createInteractionsStore(dispatcher),
    scheduledMessages: createScheduledMessagesStore(dispatcher),
    voiceStates: createVoiceStatesStore(dispatcher),
    voiceChannels: createVoiceChannelsStore(dispatcher),
    voiceEffects: createVoiceEffectsStore(dispatcher),
    ownVoice: createOwnVoiceStore(dispatcher),
    voiceSettings: createVoiceSettingsStore(dispatcher),
    rtcConnections: createRtcConnectionsStore(dispatcher),
    speaking: createSpeakingStore(dispatcher),
    callVideos: createCallVideosStore(dispatcher),
    callViews: createCallViewsStore(dispatcher),
    streams: createStreamsStore(dispatcher),
    streamSettings: createStreamSettingsStore(dispatcher),
    streamPreviews: createStreamPreviewsStore(dispatcher),
    runningGame: createRunningGameStore(dispatcher),
    appActivities: createAppActivitiesStore(dispatcher),
    spotify: createSpotifyStore(dispatcher),
    stageInstances: createStageInstancesStore(dispatcher),
    stickerPacks: createStickerPacksStore(dispatcher),
    sounds: createSoundsStore(dispatcher),
    topExpressions: createTopExpressionsStore(dispatcher),
    guildProfiles: createGuildProfilesStore(dispatcher),
    serverHubs: createServerHubsStore(dispatcher),
    boosts: createBoostsStore(dispatcher),
    powerups: createPowerupsStore(dispatcher),
    gameServers: createGameServersStore(dispatcher),
    gameOrganizations: createGameOrganizationsStore(dispatcher),
    welcomeScreens: createWelcomeScreensStore(dispatcher),
    memberVerification: createMemberVerificationStore(dispatcher),
    applicants: createApplicantsStore(dispatcher),
    joinRequests: createJoinRequestsStore(dispatcher),
    onboarding: createOnboardingStore(dispatcher),
    gifts: createGiftsStore(dispatcher),
    invites: createInvitesStore(dispatcher),
    guildTemplates: createGuildTemplatesStore(dispatcher),
    serverLists: createServerListsStore(dispatcher),
    scheduledEvents: createScheduledEventsStore(dispatcher),
    eventRsvps: createEventRsvpsStore(dispatcher),
    archivedThreads: createArchivedThreadsStore(dispatcher),
    activityInstances: createActivityInstancesStore(dispatcher),
    views: createViewsStore(dispatcher),
  };

  const ownPresence = createOwnPresenceStore(independent);
  const readers = createReaders(independent);
  const hiddenMedia = createHiddenMediaStore(independent);
  const messages = createMessagesStore(dispatcher, independent);
  const savedMessages = createSavedMessagesStore(dispatcher, independent);
  const recentMentions = createRecentMentionsStore(dispatcher, independent, readers.permissions);
  const messagePreviews = createMessagePreviewsStore(dispatcher, independent);
  const readStates = createReadStatesStore(dispatcher, { ...independent, messages }, readers);
  const forumPosts = createForumPostsStore(dispatcher, { ...independent, readStates });
  const featureReadStates = createFeatureReadStatesStore(dispatcher, independent);
  const voiceParticipants = createVoiceParticipantsStore(independent);

  return {
    ...independent,
    hiddenMedia,
    messages,
    messagePreviews,
    savedMessages,
    recentMentions,
    unreadInbox: createUnreadInboxStore(dispatcher, independent),
    readStates,
    ownPresence,
    threadMemberLists: createThreadMemberListsStore({ ...independent, ownPresence }),
    pins: createPinsStore(dispatcher, independent),
    reactors: createReactorsStore(dispatcher),
    search: createSearchStore(dispatcher, independent),
    collectibles: createCollectiblesStore(dispatcher),
    commands: createCommandsStore(dispatcher, independent),

    friends: createFriendsStore(independent),
    gameFriends: createGameFriendsStore(independent),
    featureReadStates,
    forumPosts,
    privateChannels: createPrivateChannelsStore({ ...independent, readStates }),
    guildList: createGuildListStore(independent),
    guildUnreads: createGuildUnreadsStore({ ...independent, readStates, featureReadStates }, readers),
    voiceParticipants,
    incomingCalls: createIncomingCallsStore({ ...independent, ownPresence }),
    callParticipants: createCallParticipantsStore({ ...independent, voiceParticipants }),
    expressions: createExpressionsStore(independent),

    // Last, so everything is there when it says the client is ready.
    session: createSessionStore(dispatcher),
  };
};

export type Stores = ReturnType<typeof createStores>;
