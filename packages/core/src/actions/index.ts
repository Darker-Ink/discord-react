import { createAuthActions } from './auth';
import { createChannelActions } from './channels';
import type { ActionContext } from './context';
import { createGuildActions } from './guilds';
import { createMessageActions } from './messages';
import { createSettingsActions } from './settings';

export type { Credentials, MfaChallenge, MfaMethod } from './auth';
export type { OutgoingMessage } from './messages';

export const createActions = (context: ActionContext) => ({
  auth: createAuthActions(context),
  messages: createMessageActions(context),
  channels: createChannelActions(context),
  guilds: createGuildActions(context),
  settings: createSettingsActions(context),
});
