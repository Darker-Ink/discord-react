import { createAuthActions } from './auth';
import { createChannelActions } from './channels';
import type { ActionContext } from './context';
import { createGuildActions } from './guilds';
import { createInteractionActions } from './interactions';
import { createMessageActions } from './messages';
import { createRelationshipActions } from './relationships';
import { createSettingsActions } from './settings';
import { createThreadActions } from './threads';
import { watchMutes } from './watchMutes';

export type { Credentials, MfaChallenge, MfaMethod, PasswordResetMethod, Registration } from './auth';
export * from './loginIssues';
export type { ComponentInteraction } from './interactions';
export type { OutgoingMessage } from './messages';

export const createActions = (context: ActionContext) => {
  watchMutes(context);

  return {
    auth: createAuthActions(context),
    messages: createMessageActions(context),
    channels: createChannelActions(context),
    guilds: createGuildActions(context),
    interactions: createInteractionActions(context),
    relationships: createRelationshipActions(context),
    settings: createSettingsActions(context),
    threads: createThreadActions(context),
  };
};
