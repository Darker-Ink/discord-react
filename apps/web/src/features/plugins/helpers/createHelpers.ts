import type { PluginHelpers } from '@discord/plugin-api';
import { createAddButton } from './buttons';
import { createAddCommand } from './commands';
import { createAddMenuItems } from './menus';
import { createBeforeSend, createBeforeShow } from './messageChanges';
import { createAddMessageExtra } from './messageExtras';
import type { HelperTools } from './types';

/**
 * What plugins do often. They stay the same while the app changes, and there's nothing for them in the app itself: they
 * patch it like a plugin does.
 */
export const createHelpers = (tools: HelperTools): PluginHelpers => ({
  addButton: createAddButton(tools),
  addMenuItems: createAddMenuItems(tools),
  addCommand: createAddCommand(tools),
  addMessageExtra: createAddMessageExtra(tools),
  beforeSend: createBeforeSend(tools),
  beforeShow: createBeforeShow(tools),
});
