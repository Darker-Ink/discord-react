import { createAccountActions } from './account';
import { createAgeCheckActions } from './ageChecks';
import { createAppActivityActions } from './appActivities';
import { createApplicationActions } from './applications';
import { createAuditLogActions } from './auditLog';
import { createAuthActions } from './auth';
import { createAutoModActions } from './autoMod';
import { createBillingActions } from './billing';
import { createBoostActions } from './boosts';
import { createCallActions } from './calls';
import { createChannelManagementActions } from './channelManagement';
import { createCollectibleActions } from './collectibles';
import { createCommandActions } from './commands';
import { createApplicantActions } from './applicants';
import { createCommunityActions } from './community';
import { createConnectionActions } from './connections';
import type { ActionContext } from './context';
import { createDiscoveryActions } from './discovery';
import { createDraftActions } from './drafts';
import { createExpressionActions } from './expressions';
import { createGameActions } from './games';
import { createGameOrganizationActions } from './gameOrganizations';
import { createGameServerActions } from './gameServers';
import { createGameAnnouncementActions } from './gameAnnouncements';
import { createGameFriendActions } from './gameFriends';
import { createGifActions } from './gifs';
import { createGuildListActions } from './guildList';
import { createGuildManagementActions } from './guildManagement';
import { createGuildSettingsActions } from './guildSettings';
import { createGuildTemplateActions } from './guildTemplates';
import { createIdleActions } from './idle';
import { createIncidentActions } from './incidents';
import { createInsightActions } from './insights';
import { createIntegrationActions } from './integrations';
import { createInteractionActions, createInteractionSender } from './interactions';
import { createInboxActions } from './inbox';
import { createGiftActions } from './gifts';
import { createInviteActions } from './invites';
import { createJoiningActions } from './joining';
import { createLibraryActions } from './library';
import { createMemberActions } from './members';
import { createMemberSearchActions } from './memberSearch';
import { createMessageActions } from './messages';
import { createSendQueue } from './messages/createSendQueue';
import { createModerationActions } from './moderation';
import { createOnboardingActions } from './onboarding';
import { createProfileWidgetActions } from './profileWidgets';
import { createPrivateChannelActions } from './privateChannels';
import { createRecentActivityActions } from './recentActivity';
import { createReadStateActions } from './readStates';
import { createPresenceActions } from './presences';
import { createRelationshipActions } from './relationships';
import { createReportActions } from './reports';
import { createRoleActions } from './roles';
import { createServerHubActions } from './serverHubs';
import { createServerListActions } from './serverLists';
import { createScheduledMessageActions } from './scheduledMessages';
import { createSearchActions } from './search';
import { createScheduledEventActions } from './scheduledEvents';
import { createSettingsActions } from './settings';
import { createStageActions } from './stages';
import { createSpotifyActions } from './spotify';
import { createStreamActions } from './streams';
import { createStudentHubActions } from './studentHubs';
import { createSubscriptionActions } from './subscriptions';
import { createThreadActions } from './threads';
import { createTypingActions } from './typing';
import { createUploadActions, createUploader } from './uploads';
import { createUserActions } from './users';
import { createViewActions } from './views';
import { createVoiceActions } from './voice';
import { createVoiceDeviceActions } from './voiceDevices';
import { createVoiceSession } from '@core/voice/session';
import { createBadgeActions } from './badges';
import { createWishlistActions } from './wishlists';
import { watchMediaScans } from './watchMediaScans';
import { watchMutes } from './watchMutes';
import { watchNotifications } from './watchNotifications';
import { watchOwnPresence } from './watchOwnPresence';
import { watchSlowmode } from './watchSlowmode';

export type * from './account';
export type * from './studentHubs';
export type * from './applications';
export type * from './auditLog';
export type { Credentials, MfaChallenge, PasswordResetMethod } from './auth';
export type { LocationMetadata, Registration } from './authRegistration';
export type * from './autoMod';
export type * from './channelManagement';
export type * from './community';
export type * from './connections';
export type { ClientStorage } from './context';
export type { Load } from './createLoader';
export type * from './discovery';
export type { EmojiSource, NewEmoji, SoundDetails, SourceGuild, StickerDetails } from './expressions';
export type * from './gifs';
export type * from './guildManagement';
export type { TemplateDetails } from './guildTemplates';
export type { IncidentActions, RaidOutcome } from './incidents';
export { hasInsights } from './insights';
export type * from './integrations';
export type { GuildCommand, GuildCommandPermissions } from './commands';
export type { ProfileRequestType } from './users';
export { InteractionError, type ComponentInteraction } from './interactions';
export type { InviteOptions } from './invites';
export * from './loginIssues';
export type { ForwardOptions, ReactionOptions } from './messages';
export type * from './moderation';
export type { PartyInvite } from './presences';
export type { GroupChanges } from './privateChannels';
export type { FriendRequestOptions, RelationshipOptions } from './relationships';
export type * from './reports';
export type * from './roles';
export type { ScheduledMessageChanges } from './scheduledMessages';
export { getSearchPageCount, RESULTS_PER_PAGE, type SearchOptions } from './search';
export type { NewCustomStatus, SettableStatus } from './settings';
export type { ScheduledEventDetails } from './scheduledEvents';
export type { StageOptions } from './stages';
export type { ThreadSearch } from './threads';
export { UploadError } from './uploads';
export type { ShareTarget } from './streams';
export type { OutgoingVoiceEffect } from './voice';
export type { CameraPreview, MicrophoneTest } from './voiceDevices';

export const createActions = (context: ActionContext) => {
  watchMediaScans(context);
  watchMutes(context);
  watchNotifications(context);
  watchOwnPresence(context);
  watchSlowmode(context);

  const settings = createSettingsActions(context);
  const uploader = createUploader(context);
  const queue = createSendQueue();
  const sender = createInteractionSender(context);
  const members = createMemberActions(context);
  const threads = createThreadActions(context, uploader);
  const stages = createStageActions(context);
  const messages = createMessageActions(context, uploader, queue);
  const moderation = createModerationActions(context);
  const privateChannels = createPrivateChannelActions(context);
  const applications = createApplicationActions(context);
  const games = createGameActions(context);
  const users = createUserActions(context);
  const readStates = createReadStateActions(context, threads, settings);
  const voiceSession = createVoiceSession(context);

  return {
    account: createAccountActions(context),
    ageChecks: createAgeCheckActions(context),
    appActivities: createAppActivityActions(context),
    applications,
    auditLog: createAuditLogActions(context),
    auth: createAuthActions(context),
    autoMod: createAutoModActions(context),
    billing: createBillingActions(context),
    boosts: createBoostActions(context),
    calls: createCallActions(context),
    channels: { ...createTypingActions(context), ...createChannelManagementActions(context) },

    collectibles: createCollectibleActions(context),

    commands: createCommandActions(context, {
      sender,
      uploader,
      queue,
      recordUse: settings.recordUse,
      requestMembers: members.request,
      builtInTools: { messages, moderation, privateChannels, threads },
    }),

    applicants: createApplicantActions(context),
    community: createCommunityActions(context),
    connections: createConnectionActions(context),
    discovery: createDiscoveryActions(context),
    drafts: createDraftActions(context),
    expressions: createExpressionActions(context),
    games: { ...games, ...createGameAnnouncementActions(context) },
    gameOrganizations: createGameOrganizationActions(context),
    gameServers: createGameServerActions(context),
    gameFriends: createGameFriendActions(context),
    gifs: createGifActions(context),
    guildList: createGuildListActions(context, settings),
    guilds: { ...createGuildSettingsActions(context), ...createGuildManagementActions(context) },
    guildTemplates: createGuildTemplateActions(context),
    idle: createIdleActions(context),
    incidents: createIncidentActions(context),
    insights: createInsightActions(context),
    integrations: createIntegrationActions(context),
    interactions: createInteractionActions(context, sender, uploader),
    inbox: createInboxActions(context, { settings, readStates }),
    gifts: createGiftActions(context),
    invites: createInviteActions(context),
    joining: createJoiningActions(context),
    library: createLibraryActions(context),
    members,
    memberSearch: createMemberSearchActions(context),
    messages,
    moderation,
    onboarding: createOnboardingActions(context),
    privateChannels,
    profileWidgets: createProfileWidgetActions(context, { applications, games }),
    recentActivity: createRecentActivityActions(context, applications),
    readStates,
    presences: createPresenceActions(context),
    relationships: createRelationshipActions(context),
    reports: createReportActions(context),
    roles: createRoleActions(context),
    serverHubs: createServerHubActions(context),
    serverLists: createServerListActions(context),
    search: createSearchActions(context),
    settings,
    scheduledEvents: createScheduledEventActions(context, stages),
    scheduledMessages: createScheduledMessageActions(context, uploader),
    spotify: createSpotifyActions(context),
    stages,
    studentHubs: createStudentHubActions(context),
    subscriptions: createSubscriptionActions(context),
    threads,
    uploads: createUploadActions(context, uploader),
    users,
    views: createViewActions(context),
    streams: createStreamActions(context, voiceSession),
    voice: {
      ...createVoiceActions(context, voiceSession),
      ...createVoiceDeviceActions(context, voiceSession, settings),
    },
    badges: createBadgeActions(context, users),
    wishlists: createWishlistActions(context, users),
  };
};
