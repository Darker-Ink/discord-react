import { createContext, useContext } from 'react';
import { CHANNEL_PERMISSION_DESCRIPTIONS } from './text/channelDescriptions';
import { PERMISSION_NAMES } from './text/permissionNames';
import { SERVER_PERMISSION_DESCRIPTIONS } from './text/serverDescriptions';

// Strings the permission lists render, in the client's en-US wording. Apps can provide translations through
// PermissionsI18nContext.
export const DEFAULT_PERMISSIONS_I18N = {
  ...PERMISSION_NAMES,
  ...SERVER_PERMISSION_DESCRIPTIONS,
  ...CHANNEL_PERMISSION_DESCRIPTIONS,
  PERMISSION_OVERRIDE_DENY: 'Deny',
  PERMISSION_OVERRIDE_PASSTHROUGH: 'Passthrough',
  PERMISSION_OVERRIDE_ALLOW: 'Allow',
  PERMISSION_OVERRIDE_ACTION_LABEL: (permissionName: string, action: string) => `${permissionName}, ${action}`,
  ROLE_PERMISSIONS_EMPTY_TEXT: 'No permissions found',
  ROLE_PERMISSIONS_SEARCH_PLACEHOLDER: 'Search permissions',
  ROLE_PERMISSIONS_SEARCH_RESULTS_COUNT: (count: number) =>
    count === 0 ? 'No permissions found' : `${count} ${count === 1 ? 'permission' : 'permissions'} found`,
  ROLE_PERMISSIONS_CLEAR_PERMISSIONS: 'Clear permissions',
  REMOVE: 'Remove',
  REMOVE_ROLE_OR_USER: (name: string) => `Remove ${name}`,
};

export type PermissionsI18n = typeof DEFAULT_PERMISSIONS_I18N;

export const PermissionsI18nContext = createContext<PermissionsI18n>(DEFAULT_PERMISSIONS_I18N);

PermissionsI18nContext.displayName = 'PermissionsI18nContext';

export const usePermissionsI18n = () => useContext(PermissionsI18nContext);
