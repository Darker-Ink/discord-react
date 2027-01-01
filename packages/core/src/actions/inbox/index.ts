import type { ActionContext } from '@core/actions/context';
import type { SettingsEditor } from '@core/actions/settings/createSettingsEditor';
import { createMentionActions } from './mentions';
import { createSavedMessageActions } from './savedMessages';
import { createUnreadChannelActions } from './unreadChannels';

/** What the inbox at the top of the app shows. */
export const createInboxActions = (context: ActionContext, settings: Pick<SettingsEditor, 'edit'>) => ({
  ...createMentionActions(context),
  ...createSavedMessageActions(context),
  ...createUnreadChannelActions(context, settings),
});
