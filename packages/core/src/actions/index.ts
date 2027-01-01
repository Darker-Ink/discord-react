import { createAccountActions } from './account';
import { createApplicationActions } from './applications';
import { createAuthActions } from './auth';
import { createConnectionActions } from './connections';
import { createGifActions } from './gifs';
import { createReportActions } from './reports';
import { createCallActions } from './calls';
import type { ActionContext } from './context';
import { createGuildListActions } from './guildList';
import { createDraftActions } from './drafts';
import { createGuildSettingsActions } from './guildSettings';
import { createIdleActions } from './idle';
import { createExpressionActions } from './expressions';
import { createGuildTemplateActions } from './guildTemplates';
import { createIncidentActions } from './incidents';
import { createInviteActions } from './invites';
import { createJoiningActions } from './joining';
import { createOnboardingActions } from './onboarding';
import { createServerListActions } from './serverLists';
import { createInteractionActions } from './interactions';
import { createMemberSearchActions } from './memberSearch';
import { createMemberActions } from './members';
import { createMessageActions } from './messages';
import { createReadStateActions } from './readStates';
import { createPrivateChannelActions } from './privateChannels';
import { createRelationshipActions } from './relationships';
import { createSettingsActions } from './settings';
import { createStageActions } from './stages';
import { createSubscriptionActions } from './subscriptions';
import { createThreadActions } from './threads';
import { createTypingActions } from './typing';
import { createViewActions } from './views';
import { createVoiceActions } from './voice';
import { createUserActions } from './users';
import { watchMutes } from './watchMutes';
import { watchOwnPresence } from './watchOwnPresence';
import { createUploadActions, createUploader } from './uploads';
import { watchSlowmode } from './watchSlowmode';

export type * from './account';
export type * from './applications';
export type * from './connections';
export type * from './gifs';
export type * from './reports';
export type { Credentials, MfaChallenge, MfaMethod, PasswordResetMethod } from './auth';
export type { ClientStorage } from './context';
export type { LocationMetadata, Registration } from './authRegistration';
export * from './loginIssues';
export type { Load } from './createLoader';
export type { EmojiSource, NewEmoji, SoundDetails, SourceGuild, StickerDetails } from './expressions';
export type { TemplateDetails } from './guildTemplates';
export type { IncidentActions } from './incidents';
export type { InviteOptions } from './invites';
export type { ComponentInteraction } from './interactions';
export type { NewCustomStatus, SettableStatus } from './settings';
export type { GroupChanges } from './privateChannels';
export type { FriendRequestOptions, RelationshipOptions } from './relationships';
export type { StageOptions } from './stages';
export type { ForwardOptions, ReactionOptions } from './messages';
export { UploadError } from './uploads';
export type { ThreadSearch } from './threads';
export type { OutgoingVoiceEffect } from './voice';

export const createActions = (context: ActionContext) => {
  watchMutes(context);
  watchOwnPresence(context);
  watchSlowmode(context);

  const settings = createSettingsActions(context);
  const uploader = createUploader(context);

  const threads = createThreadActions(context);

  return {
    account: createAccountActions(context),
    applications: createApplicationActions(context),
    auth: createAuthActions(context),
    members: createMemberActions(context),
    memberSearch: createMemberSearchActions(context),
    messages: createMessageActions(context, uploader),
    uploads: createUploadActions(context, uploader),
    drafts: createDraftActions(context),
    calls: createCallActions(context),
    channels: createTypingActions(context),
    connections: createConnectionActions(context),
    gifs: createGifActions(context),
    guildList: createGuildListActions(context, settings),
    guilds: createGuildSettingsActions(context),
    idle: createIdleActions(context),
    interactions: createInteractionActions(context),
    expressions: createExpressionActions(context),
    guildTemplates: createGuildTemplateActions(context),
    incidents: createIncidentActions(context),
    invites: createInviteActions(context),
    joining: createJoiningActions(context),
    onboarding: createOnboardingActions(context),
    serverLists: createServerListActions(context),
    reports: createReportActions(context),
    readStates: createReadStateActions(context, threads.open),
    privateChannels: createPrivateChannelActions(context),
    relationships: createRelationshipActions(context),
    settings,
    stages: createStageActions(context),
    subscriptions: createSubscriptionActions(context),
    threads,
    views: createViewActions(context),
    voice: createVoiceActions(context),
    users: createUserActions(context),
  };
};
