import type { ActionContext } from '@core/actions/context';
import { createMentionActions } from './mentions';
import { createSavedMessageActions } from './savedMessages';
import { createUnreadActions } from './unreads';

/** What the inbox at the top of the app shows. */
export const createInboxActions = (context: ActionContext, actions: Parameters<typeof createUnreadActions>[1]) => ({
  ...createMentionActions(context),
  ...createSavedMessageActions(context),
  ...createUnreadActions(context, actions),
});
