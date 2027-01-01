import type { ActionContext } from '@core/actions/context';
import { createBanActions } from './bans';
import { createMemberEditActions } from './memberEdits';
import { createPruneActions } from './prune';

export type { BulkResult, MemberChanges } from './memberEdits';

/** Against members. Reasons are for the audit log, and the person doesn't see them. */
export const createModerationActions = (context: ActionContext) => ({
  ...createBanActions(context),
  ...createMemberEditActions(context),
  ...createPruneActions(context),
});

export type ModerationActions = ReturnType<typeof createModerationActions>;
