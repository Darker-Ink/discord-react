import { intl, t } from '@discord-react/intl';
import type { PermissionsI18n } from 'discord-mana';
import { createChannelDescriptions } from './channelDescriptions';
import { createPermissionNames } from './names';
import { createServerDescriptions } from './serverDescriptions';

export const createPermissionsText = (): PermissionsI18n => ({
  ...createPermissionNames(),
  ...createServerDescriptions(),
  ...createChannelDescriptions(),
  PERMISSION_OVERRIDE_DENY: intl.string(t.PERMISSION_OVERRIDE_DENY),
  PERMISSION_OVERRIDE_PASSTHROUGH: intl.string(t.PERMISSION_OVERRIDE_PASSTHROUGH),
  PERMISSION_OVERRIDE_ALLOW: intl.string(t.PERMISSION_OVERRIDE_ALLOW),

  PERMISSION_OVERRIDE_ACTION_LABEL: (permissionName, action) =>
    intl.formatToPlainString(t.PERMISSION_OVERRIDE_ACTION_LABEL, { permissionName, action }),

  ROLE_PERMISSIONS_EMPTY_TEXT: intl.string(t.ROLE_PERMISSIONS_EMPTY_TEXT),
  ROLE_PERMISSIONS_SEARCH_PLACEHOLDER: intl.string(t.ROLE_PERMISSIONS_SEARCH_PLACEHOLDER),

  ROLE_PERMISSIONS_SEARCH_RESULTS_COUNT: (count) =>
    intl.formatToPlainString(t.ROLE_PERMISSIONS_SEARCH_RESULTS_COUNT, { count }),

  ROLE_PERMISSIONS_CLEAR_PERMISSIONS: intl.string(t.ROLE_PERMISSIONS_CLEAR_PERMISSIONS),
  REMOVE: intl.string(t.REMOVE),
  REMOVE_ROLE_OR_USER: (name) => intl.formatToPlainString(t.REMOVE_ROLE_OR_USER, { name }),
});
