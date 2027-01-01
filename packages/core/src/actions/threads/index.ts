import type { ActionContext } from '@core/actions/context';
import type { Uploader } from '@core/actions/uploads';
import { createCreatingActions } from './creating';
import { createEditingActions } from './editing';
import { createLoadingActions } from './loading';
import { createMembershipActions } from './membership';
import { createTagActions } from './tags';

export type { ThreadSearch } from './loading';

/** Threads, and posts in forums, which are threads too. */
export const createThreadActions = (context: ActionContext, uploader: Uploader) => ({
  ...createLoadingActions(context),
  ...createCreatingActions(context, uploader),
  ...createEditingActions(context),
  ...createMembershipActions(context),
  tags: createTagActions(context),
});

export type ThreadActions = ReturnType<typeof createThreadActions>;
