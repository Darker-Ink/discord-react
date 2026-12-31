import { createAuthActions } from './auth';
import { createChannelActions } from './channels';
import type { ActionContext } from './context';
import { createGuildActions } from './guilds';
import { createIdleActions } from './idle';
import { createInteractionActions } from './interactions';
import { createMessageActions } from './messages';
import { createRelationshipActions } from './relationships';
import { createSettingsActions } from './settings';
import { createSubscriptionActions } from './subscriptions';
import { createThreadActions } from './threads';
import { watchMutes } from './watchMutes';

export type { Credentials, MfaChallenge, MfaMethod, PasswordResetMethod } from './auth';
export type { LocationMetadata, Registration } from './authRegistration';
export * from './loginIssues';
export type { ComponentInteraction } from './interactions';
export type { MessagePin, OutgoingMessage } from './messages';
export type { NewCustomStatus, SettableStatus } from './settings';
export type { ThreadSearch } from './threads';

export const createActions = (context: ActionContext) => {
  watchMutes(context);

  return {
    auth: createAuthActions(context),
    messages: createMessageActions(context),
    channels: createChannelActions(context),
    guilds: createGuildActions(context),
    idle: createIdleActions(context),
    interactions: createInteractionActions(context),
    relationships: createRelationshipActions(context),
    settings: createSettingsActions(context),
    subscriptions: createSubscriptionActions(context),
    threads: createThreadActions(context),
  };
};
