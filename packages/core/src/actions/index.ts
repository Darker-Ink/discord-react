import { createAccountActions } from './account';
import { createAuthActions } from './auth';
import { createChannelActions } from './channels';
import type { ActionContext } from './context';
import { createGuildListActions } from './guildList';
import { createGuildActions } from './guilds';
import { createIdleActions } from './idle';
import { createInteractionActions } from './interactions';
import { createMessageActions } from './messages';
import { createRelationshipActions } from './relationships';
import { createSettingsActions } from './settings';
import { createStageActions } from './stages';
import { createSubscriptionActions } from './subscriptions';
import { createThreadActions } from './threads';
import { createVoiceActions } from './voice';
import { createUserActions } from './users';
import { watchMutes } from './watchMutes';
import { watchOwnPresence } from './watchOwnPresence';

export type * from './account';
export type { Credentials, MfaChallenge, MfaMethod, PasswordResetMethod } from './auth';
export type { ClientStorage } from './context';
export type { LocationMetadata, Registration } from './authRegistration';
export * from './loginIssues';
export type { ComponentInteraction } from './interactions';
export type { MessagePin, OutgoingMessage } from './messages';
export type { NewCustomStatus, SettableStatus } from './settings';
export type { StageOptions } from './stages';
export type { ThreadSearch } from './threads';
export type { OutgoingVoiceEffect } from './voice';

export const createActions = (context: ActionContext) => {
  watchMutes(context);
  watchOwnPresence(context);

  const settings = createSettingsActions(context);

  return {
    account: createAccountActions(context),
    auth: createAuthActions(context),
    messages: createMessageActions(context),
    channels: createChannelActions(context),
    guilds: createGuildActions(context),
    guildList: createGuildListActions(context, settings),
    idle: createIdleActions(context),
    interactions: createInteractionActions(context),
    relationships: createRelationshipActions(context),
    settings,
    stages: createStageActions(context),
    subscriptions: createSubscriptionActions(context),
    threads: createThreadActions(context),
    voice: createVoiceActions(context),
    users: createUserActions(context),
  };
};
