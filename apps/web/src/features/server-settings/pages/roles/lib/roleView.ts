export type RoleTab = 'display' | 'permissions' | 'links' | 'members';

/** What's open on the page. Without a role it's the list. */
export interface RoleView {
  roleId: string | null;
  tab: RoleTab;

  /** Whether the name is ready to be changed, which it is for a copy. */
  isNameFocused?: boolean;
}

export const LIST: RoleView = { roleId: null, tab: 'display' };
